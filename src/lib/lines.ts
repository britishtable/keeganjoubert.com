import type { LonLat } from './geo';

/** Positions from a GPX file's track or route points, as [lon, lat]. Times and everything else are dropped. */
export function gpxToLine(xml: string): LonLat[] {
  const points: LonLat[] = [];
  for (const m of xml.matchAll(/<(?:trkpt|rtept)\b([^>]*)>/g)) {
    const lat = /\blat="([-\d.]+)"/.exec(m[1]), lon = /\blon="([-\d.]+)"/.exec(m[1]);
    if (lat && lon) points.push([Number(lon[1]), Number(lat[1])]);
  }
  return points;
}

// Metres east/north of an origin; good enough at the scale of a hike.
function toMetres([lon, lat]: LonLat, [lon0, lat0]: LonLat): [number, number] {
  return [(lon - lon0) * 111320 * Math.cos((lat0 * Math.PI) / 180), (lat - lat0) * 110540];
}

function distToSegment(p: [number, number], a: [number, number], b: [number, number]) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/** Douglas–Peucker: drop points within `toleranceM` metres of the simplified line. Always keeps the ends. */
export function simplify(line: LonLat[], toleranceM: number): LonLat[] {
  if (line.length <= 2) return line;
  const m = line.map(p => toMetres(p, line[0]));
  const keep = new Array(line.length).fill(false);
  keep[0] = keep[line.length - 1] = true;
  const stack: [number, number][] = [[0, line.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop()!;
    let far = -1, farD = 0;
    for (let i = s + 1; i < e; i++) {
      const d = distToSegment(m[i], m[s], m[e]);
      if (d > farD) { farD = d; far = i; }
    }
    if (far >= 0 && farD > toleranceM) { keep[far] = true; stack.push([s, far], [far, e]); }
  }
  return line.filter((_, i) => keep[i]);
}

/** Footpaths as a graph: node id → position, and undirected edges between node ids. */
export interface PathNetwork { nodes: Record<string, LonLat>; edges: [string, string][] }

function metresBetween(a: LonLat, b: LonLat) {
  const [x, y] = toMetres(b, a);
  return Math.hypot(x, y);
}

/** The shortest way along the paths from the first point to the last, through each point in order. */
export function routeThrough(net: PathNetwork, points: LonLat[]): LonLat[] {
  const adj = new Map<string, [string, number][]>();
  for (const [a, b] of net.edges) {
    const d = metresBetween(net.nodes[a], net.nodes[b]);
    (adj.get(a) ?? adj.set(a, []).get(a)!).push([b, d]);
    (adj.get(b) ?? adj.set(b, []).get(b)!).push([a, d]);
  }
  // Snap only to networks of real size: OSM has many stray path fragments that lead nowhere. Separate networks
  // (like Lion's Head, joined to Table Mountain only by roads) are kept if they're at least 1% of the largest.
  const seen = new Set<string>(), parts: string[][] = [];
  for (const start of Object.keys(net.nodes)) {
    if (seen.has(start)) continue;
    const part = [start]; seen.add(start);
    for (let i = 0; i < part.length; i++) for (const [n] of adj.get(part[i]) ?? []) if (!seen.has(n)) { seen.add(n); part.push(n); }
    parts.push(part);
  }
  const largest = Math.max(...parts.map(p => p.length));
  let ids = parts.filter(p => p.length >= Math.max(3, largest * 0.01)).flat();
  if (!ids.length) ids = Object.keys(net.nodes);
  const nearest = (p: LonLat) => ids.reduce((best, id) => (metresBetween(p, net.nodes[id]) < metresBetween(p, net.nodes[best]) ? id : best), ids[0]);

  function shortest(from: string, to: string): string[] {
    const dist = new Map<string, number>([[from, 0]]), prev = new Map<string, string>();
    const open = new Set([from]);
    while (open.size) {
      let cur = '', best = Infinity;
      for (const id of open) { const d = dist.get(id)!; if (d < best) { best = d; cur = id; } }
      open.delete(cur);
      if (cur === to) break;
      for (const [next, w] of adj.get(cur) ?? []) {
        const nd = best + w;
        if (nd < (dist.get(next) ?? Infinity)) { dist.set(next, nd); prev.set(next, cur); open.add(next); }
      }
    }
    if (!dist.has(to)) throw new Error(`No path between ${from} and ${to}`);
    const out = [to];
    while (out[0] !== from) out.unshift(prev.get(out[0])!);
    return out;
  }

  const stops = points.map(nearest);
  const route: string[] = [stops[0]];
  for (let i = 1; i < stops.length; i++) route.push(...shortest(stops[i - 1], stops[i]).slice(1));
  return route.map(id => net.nodes[id]);
}
