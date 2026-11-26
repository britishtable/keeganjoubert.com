import { sampleElevation, type ElevGrid } from './contours';

export type LonLat = [lon: number, lat: number];
export interface LineStats { distanceKm: number; ascentM: number }

const R = 6371.0088; // mean Earth radius, km
const DEAD_BAND = 8; // metres

function haversineKm([lon1, lat1]: LonLat, [lon2, lat2]: LonLat): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Distance along a line, and the metres climbed on it. Elevation is sampled at least every 25 m and
 * smoothed over three samples, so the elevation model's small bumps don't add up to false climbing.
 */
export function lineStats(coords: LonLat[], grid: ElevGrid): LineStats {
  if (coords.length < 2) return { distanceKm: 0, ascentM: 0 };
  let distanceKm = 0;
  const heights: number[] = [sampleElevation(grid, ...coords[0])];
  for (let i = 1; i < coords.length; i++) {
    const a = coords[i - 1], b = coords[i];
    const d = haversineKm(a, b);
    distanceKm += d;
    const steps = Math.max(1, Math.ceil(d / 0.025));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      heights.push(sampleElevation(grid, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t));
    }
  }
  const smooth = heights.map((_, i) => {
    const w = heights.slice(Math.max(0, i - 1), i + 2);
    return w.reduce((x, y) => x + y, 0) / w.length;
  });
  // Dead band: a rise only counts once it's at least DEAD_BAND metres above the last low point, so the
  // elevation model's wobble on steep ground doesn't add up. A long climb loses at most DEAD_BAND overall.
  let ascentM = 0, ref = smooth[0];
  for (const h of smooth) {
    if (h - ref >= DEAD_BAND) { ascentM += h - ref; ref = h; }
    else if (ref - h >= DEAD_BAND) ref = h;
  }
  const last = smooth[smooth.length - 1];
  if (last > ref) ascentM += last - ref;
  return { distanceKm, ascentM: Math.round(ascentM) };
}

export interface ProfilePoint { km: number; m: number; at: LonLat }

/** `n` evenly spaced points along a line: distance from the start, elevation, and position. */
export function profileOf(coords: LonLat[], grid: ElevGrid, n: number): ProfilePoint[] {
  const cum = [0];
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + haversineKm(coords[i - 1], coords[i]));
  const total = cum[cum.length - 1];
  return Array.from({ length: n }, (_, k) => {
    const km = (total * k) / (n - 1);
    let i = 1;
    while (i < cum.length - 1 && cum[i] < km) i++;
    const span = cum[i] - cum[i - 1] || 1, t = Math.min(1, Math.max(0, (km - cum[i - 1]) / span));
    const a = coords[i - 1], b = coords[i];
    const at: LonLat = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    return { km, m: sampleElevation(grid, ...at), at };
  });
}

export function totals(hikes: { area: string; stats: LineStats }[]) {
  return {
    routes: hikes.length,
    metresClimbed: hikes.reduce((sum, h) => sum + h.stats.ascentM, 0),
    areas: new Set(hikes.map(h => h.area)).size,
  };
}
