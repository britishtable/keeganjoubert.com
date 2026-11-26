import { getCollection, type CollectionEntry } from 'astro:content';
import type { LineStats, LonLat } from './geo';
import statsFile from '../data/hike-stats.json';

import { totals as sumUp } from './geo';

/** Routes, metres climbed and distinct areas across hikes. */
export const totals = (hikes: Hike[]) => sumUp(hikes.map(h => ({ area: h.data.area, stats: h.stats })));

export interface Hike {
  slug: string;
  data: CollectionEntry<'hikes'>['data'];
  body: string;
  line: LonLat[];
  stats: LineStats;
}

// Lines live next to each entry as GeoJSON LineStrings.
const lineFiles = import.meta.glob<string>('../content/hikes/*.geojson', { eager: true, query: '?raw', import: 'default' });
const stats = statsFile as Record<string, LineStats>;

function lineOf(slug: string): LonLat[] {
  const raw = lineFiles[`../content/hikes/${slug}.geojson`];
  return raw ? (JSON.parse(raw).geometry.coordinates as LonLat[]) : [];
}

export async function getHikes(): Promise<Hike[]> {
  const entries = await getCollection('hikes');
  return entries
    .map(e => ({
      slug: e.id,
      data: e.data,
      body: e.body ?? '',
      line: lineOf(e.id),
      stats: stats[e.id] ?? { distanceKm: 0, ascentM: 0 },
    }))
    .sort((a, b) => a.data.order - b.data.order);
}
