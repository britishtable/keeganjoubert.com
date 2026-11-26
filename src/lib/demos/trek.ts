// State for the TrekBoard demo, shaped like TrekBoard's own trip model (places with a category and a day).

export type Category = 'food' | 'nightlife' | 'sights' | 'entertainment' | 'outdoors' | 'shopping' | 'lodging' | 'transport' | 'other';
export type LonLat = [lon: number, lat: number];
export interface Day { id: string; label: string; date?: string }
export interface Place { id: string; name: string; category: Category; dayId: string | null; at: LonLat; visited?: boolean }
export interface Trip { name: string; days: Day[]; places: Place[] }
export interface View { west: number; south: number; east: number; north: number }

// TrekBoard's category colours and labels (its config/categories.ts).
export const CATEGORIES: Record<Category, { label: string; color: string }> = {
  food: { label: 'Food & Drink', color: '#e8590c' },
  nightlife: { label: 'Nightlife', color: '#ae3ec9' },
  sights: { label: 'Sights', color: '#1971c2' },
  entertainment: { label: 'Entertainment', color: '#e64980' },
  outdoors: { label: 'Outdoors', color: '#74b816' },
  shopping: { label: 'Shopping', color: '#f59f00' },
  lodging: { label: 'Lodging', color: '#6741d9' },
  transport: { label: 'Transport', color: '#2f9e44' },
  other: { label: 'Other', color: '#868e96' },
};

let counter = 0;
export function addPlace(trip: Trip, dayId: string, at: LonLat, category: Category): Trip {
  const id = `new-${Date.now().toString(36)}-${(counter++).toString(36)}`;
  return { ...trip, places: [...trip.places, { id, name: 'New place', category, dayId, at }] };
}

export function placesByDay(trip: Trip): Record<string, Place[]> {
  const out: Record<string, Place[]> = Object.fromEntries(trip.days.map(d => [d.id, []]));
  for (const p of trip.places) if (p.dayId && out[p.dayId]) out[p.dayId].push(p);
  return out;
}

export function toggleVisited(trip: Trip, id: string): Trip {
  return { ...trip, places: trip.places.map(p => (p.id === id ? { ...p, visited: !p.visited } : p)) };
}

export function visitedSummary(trip: Trip, dayId: string): string {
  const stops = placesByDay(trip)[dayId] ?? [];
  return `${stops.filter(p => p.visited).length} of ${stops.length} visited`;
}

// Web Mercator, as map tiles are drawn: y follows ln(tan(π/4 + φ/2)), not latitude itself.
const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const unMercY = (y: number) => (Math.atan(Math.exp(y)) - Math.PI / 4) * (360 / Math.PI);

export function lonLatToPixel([lon, lat]: LonLat, v: View, [w, h]: [number, number]): [number, number] {
  return [((lon - v.west) / (v.east - v.west)) * w, ((mercY(v.north) - mercY(lat)) / (mercY(v.north) - mercY(v.south))) * h];
}

export function pixelToLonLat([x, y]: [number, number], v: View, [w, h]: [number, number]): LonLat {
  return [v.west + (x / w) * (v.east - v.west), unMercY(mercY(v.north) - (y / h) * (mercY(v.north) - mercY(v.south)))];
}
