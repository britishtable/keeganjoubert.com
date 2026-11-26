// npm run platteklip — the real Platteklip Gorge profile for the KaapSpoor demo, from Keegan's hand-drawn KaapSpoor
// line and Copernicus elevation. Committed, so the build doesn't need either.
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { profileOf, type LonLat } from '../src/lib/geo';
import { readRegion } from './dem';

const g = JSON.parse(readFileSync(join(homedir(), 'Documents', 'KaapSpoor', 'data', 'route-lines.geojson'), 'utf8'));
const f = g.features.find((x: any) => x.properties.routeId.endsWith('platteklip-gorge') && x.properties.role === 'main');
const line: LonLat[] = f.geometry.coordinates.map((c: number[]) => [c[0], c[1]]);
const lons = line.map(p => p[0]), lats = line.map(p => p[1]);
const pad = 0.003;
const grid = await readRegion([Math.min(...lons) - pad, Math.min(...lats) - pad, Math.max(...lons) + pad, Math.max(...lats) + pad], 160);
const profile = profileOf(line, grid, 120);

// Positions become 0–1 within the line's own box (north up), for the small map beside the profile.
const [w, s, e, n] = [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)];
const out = profile.map(p => ({
  km: Math.round(p.km * 1000) / 1000,
  m: Math.round(p.m),
  x: Math.round(((p.at[0] - w) / (e - w)) * 1000) / 1000,
  y: Math.round(((n - p.at[1]) / (n - s)) * 1000) / 1000,
}));
writeFileSync(join(import.meta.dirname, '..', 'src', 'data', 'platteklip.json'), JSON.stringify(out) + '\n');
console.log(`platteklip: ${out[out.length - 1].km} km, ${out[0].m} m → ${Math.max(...out.map(p => p.m))} m`);
