// npm run platteklip — the real Platteklip Gorge route for the KaapSpoor demo: the elevation profile (with each point's
// position) and a map crop in KaapSpoor's map style, from Keegan's hand-drawn KaapSpoor line, Copernicus elevation and
// OpenStreetMap paths. Committed, so the build needs none of them.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { geoIdentity, geoPath } from 'd3-geo';
import { contours as d3contours } from 'd3-contour';
import { profileOf, type LonLat } from '../src/lib/geo';
import { projectToMap } from '../src/lib/demos/spoor';
import { readRegion } from './dem';

const ROOT = join(import.meta.dirname, '..');
const g = JSON.parse(readFileSync(join(homedir(), 'Documents', 'KaapSpoor', 'data', 'route-lines.geojson'), 'utf8'));
const f = g.features.find((x: any) => x.properties.routeId.endsWith('platteklip-gorge') && x.properties.role === 'main');
const line: LonLat[] = f.geometry.coordinates.map((c: number[]) => [c[0], c[1]]);
const lons = line.map(p => p[0]), lats = line.map(p => p[1]);

// The map: the route's box, padded and widened to the map's shape (W × H px).
const W = 560, H = 400;
const midLat = (Math.min(...lats) + Math.max(...lats)) / 2, kx = Math.cos((midLat * Math.PI) / 180);
const cx = (Math.min(...lons) + Math.max(...lons)) / 2, cy = midLat;
const spanLat = (Math.max(...lats) - Math.min(...lats)) * 1.45;
const spanLon = Math.max((Math.max(...lons) - Math.min(...lons)) * 1.45, (spanLat * (W / H)) / kx);
const bbox = { west: cx - spanLon / 2, east: cx + spanLon / 2, south: cy - (spanLon * kx * (H / W)) / 2, north: cy + (spanLon * kx * (H / W)) / 2 };

const grid = await readRegion([bbox.west, bbox.south, bbox.east, bbox.north], 280);
const profile = profileOf(line, await readRegion([Math.min(...lons) - 0.003, Math.min(...lats) - 0.003, Math.max(...lons) + 0.003, Math.max(...lats) + 0.003], 160), 120);

// Contours every 20 m, every fifth one darker, in KaapSpoor's colours.
const values = Array.from(grid.data);
const lo = Math.ceil(Math.min(...values) / 20) * 20, hi = Math.max(...values);
const levels = Array.from({ length: Math.floor((hi - lo) / 20) + 1 }, (_, k) => lo + k * 20);
const toPx = geoPath(geoIdentity().scale(W / grid.width)).digits(1);
const contourSvg = d3contours().size([grid.width, grid.height]).thresholds(levels)(values)
  .map(c => ({ d: toPx(c), major: c.value % 100 === 0 })).filter(c => c.d)
  .map(c => `<path class="${c.major ? 'cm' : 'c'}" d="${c.d}"/>`).join('');

// Named footpaths around the route, if the OpenStreetMap cache from the hike drafting is present.
let pathsSvg = '';
const osm = join(ROOT, '.cache', 'osm', 'tablemountain.json');
if (existsSync(osm)) {
  const els = JSON.parse(readFileSync(osm, 'utf8')).elements as any[];
  const pos = new Map<number, LonLat>();
  for (const e of els) if (e.type === 'node') pos.set(e.id, [e.lon, e.lat]);
  const inBox = ([lon, lat]: LonLat) => lon > bbox.west && lon < bbox.east && lat > bbox.south && lat < bbox.north;
  pathsSvg = els.filter(w => w.type === 'way' && /^(path|footway|track|steps)$/.test(w.tags?.highway ?? ''))
    .map(w => (w.nodes as number[]).map(n => pos.get(n)).filter((p): p is LonLat => !!p))
    .filter(pts => pts.some(inBox))
    .map(pts => `<path class="p" d="M${pts.map(p => projectToMap(p, bbox, [W, H]).map(v => v.toFixed(1)).join(',')).join('L')}"/>`).join('');
}

const STYLE = '<style>.c{fill:none;stroke:#b08968;stroke-opacity:.35;stroke-width:.8}.cm{fill:none;stroke:#b08968;stroke-opacity:.7;stroke-width:1.1}.p{fill:none;stroke:#8a5a3b;stroke-width:1.4;stroke-dasharray:3 3;stroke-opacity:.55}</style>';
writeFileSync(join(ROOT, 'src', 'assets', 'terrain', 'platteklip-map.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${STYLE}<rect width="${W}" height="${H}" fill="#f4f1ea"/>${contourSvg}${pathsSvg}</svg>`);

const routePx = line.map(p => projectToMap(p, bbox, [W, H]).map(v => Math.round(v * 10) / 10));
writeFileSync(join(ROOT, 'src', 'data', 'platteklip.json'), JSON.stringify({
  map: { width: W, height: H, bbox },
  route: routePx,
  profile: profile.map(p => ({ km: Math.round(p.km * 1000) / 1000, m: Math.round(p.m), at: projectToMap(p.at, bbox, [W, H]).map(v => Math.round(v * 10) / 10) })),
}) + '\n');
console.log(`platteklip: ${profile[profile.length - 1].km.toFixed(2)} km, ${profile[0].m} → ${Math.max(...profile.map(p => p.m))} m; map ${levels.length} contours, ${pathsSvg ? 'with' : 'without'} paths`);
