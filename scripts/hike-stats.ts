// npm run hikes — distance and climb for every hike line, from real elevation. Run after adding or changing a line;
// the result is committed so the site build doesn't need the elevation data.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lineStats, type LonLat } from '../src/lib/geo';
import { readRegion } from './dem';

const DIR = join(import.meta.dirname, '..', 'src', 'content', 'hikes');
const OUT = join(import.meta.dirname, '..', 'src', 'data', 'hike-stats.json');
const PAD = 0.005; // degrees around the line, ~500 m

const stats: Record<string, { distanceKm: number; ascentM: number }> = {};
for (const file of readdirSync(DIR).filter(f => f.endsWith('.geojson')).sort()) {
  const slug = file.replace(/\.geojson$/, '');
  const coords: LonLat[] = JSON.parse(readFileSync(join(DIR, file), 'utf8')).geometry.coordinates;
  const lons = coords.map(c => c[0]), lats = coords.map(c => c[1]);
  const west = Math.min(...lons) - PAD, east = Math.max(...lons) + PAD;
  // ~30 m cells, matching the elevation data's own resolution.
  const cols = Math.max(20, Math.round(((east - west) * 111.32 * Math.cos((lats[0] * Math.PI) / 180)) / 0.03));
  const grid = await readRegion([west, Math.min(...lats) - PAD, east, Math.max(...lats) + PAD], cols);
  const s = lineStats(coords, grid);
  stats[slug] = { distanceKm: Math.round(s.distanceKm * 10) / 10, ascentM: s.ascentM };
  console.log(`${slug}: ${stats[slug].distanceKm} km, ${stats[slug].ascentM} m up`);
}
writeFileSync(OUT, JSON.stringify(stats, null, 2) + '\n');
