import { describe, expect, test } from 'vitest';
import { addPlace, lonLatToPixel, pixelToLonLat, placesByDay, toggleVisited, visitedSummary, type Trip } from './trek';

const trip = (): Trip => ({
  name: 'Cape Town long weekend',
  days: [{ id: 'd1', label: 'Day 1', date: 'Fri 9 Oct' }, { id: 'd2', label: 'Day 2', date: 'Sat 10 Oct' }],
  places: [
    { id: 'a', name: 'Bo-Kaap', category: 'sights', dayId: 'd1', at: [18.415, -33.92] },
    { id: 'b', name: 'Kirstenbosch', category: 'outdoors', dayId: 'd2', at: [18.432, -33.988] },
  ],
});

describe('trip', () => {
  test('a new place goes into the chosen day, numbered after the others', () => {
    const t = addPlace(trip(), 'd1', [18.42, -33.93], 'food');
    expect(placesByDay(t).d1.map(p => p.category)).toEqual(['sights', 'food']);
    expect(t.places.at(-1)!.name).toBe('New place');
    expect(new Set(t.places.map(p => p.id)).size).toBe(3);
  });
  test('places are grouped by day in order', () => {
    expect(Object.fromEntries(Object.entries(placesByDay(trip())).map(([d, ps]) => [d, ps.map(p => p.id)]))).toEqual({ d1: ['a'], d2: ['b'] });
  });
  test('ticking a stop marks it visited, and again un-marks it', () => {
    let t = toggleVisited(trip(), 'a');
    expect(t.places[0].visited).toBe(true);
    expect(visitedSummary(t, 'd1')).toBe('1 of 1 visited');
    t = toggleVisited(t, 'a');
    expect(visitedSummary(t, 'd1')).toBe('0 of 1 visited');
  });
});

describe('Web Mercator placement', () => {
  const view = { west: 18.3, south: -34.4, east: 18.9, north: -33.8 };
  const size: [number, number] = [560, 920];
  test('corners land on corners', () => {
    expect(lonLatToPixel([18.3, -33.8], view, size).map(Math.round)).toEqual([0, 0]);
    expect(lonLatToPixel([18.9, -34.4], view, size).map(Math.round)).toEqual([560, 920]);
  });
  test('latitude is not linear (Mercator), so the middle latitude is not the middle pixel', () => {
    const [, y] = lonLatToPixel([18.6, -34.1], view, size);
    expect(Math.abs(y - 460)).toBeGreaterThan(0.5);
  });
  test('pixel → lon/lat → pixel round-trips', () => {
    const ll = pixelToLonLat([123, 456], view, size);
    expect(lonLatToPixel(ll, view, size).map(v => Math.round(v * 1000) / 1000)).toEqual([123, 456]);
  });
});
