import { describe, expect, test } from 'vitest';
import type { ElevGrid } from './contours';
import { lineStats, profileOf, totals } from './geo';

// One degree of latitude is ~111.2 km, so 1 km north is ~0.008993°.
const KM = 1 / 111.195;
const flat: ElevGrid = { west: 18, south: -34, east: 18.1, north: -33.9, width: 2, height: 2, data: [0, 0, 0, 0] };
// Rises 100 m from the south edge to the north edge (row 0 is north).
const ramp: ElevGrid = { west: 18, south: -34, east: 18.1, north: -34 + 1 * KM, width: 2, height: 2, data: [100, 100, 0, 0] };

describe('lineStats', () => {
  test('measures distance along the line', () => {
    expect(lineStats([[18.05, -34], [18.05, -34 + KM]], flat).distanceKm).toBeCloseTo(1, 2);
  });
  test('flat ground has no climb', () => expect(lineStats([[18.05, -34], [18.05, -34 + KM]], flat).ascentM).toBe(0));
  test('counts the climb up a slope', () => {
    expect(lineStats([[18.05, -34], [18.05, -34 + KM]], ramp).ascentM).toBeGreaterThan(95);
    expect(lineStats([[18.05, -34], [18.05, -34 + KM]], ramp).ascentM).toBeLessThan(105);
  });
  test('going up and back down counts the climb once', () => {
    const s = lineStats([[18.05, -34], [18.05, -34 + KM], [18.05, -34]], ramp);
    expect(s.ascentM).toBeGreaterThan(95);
    expect(s.ascentM).toBeLessThan(105);
    expect(s.distanceKm).toBeCloseTo(2, 2);
  });
  test('small bumps in the elevation data are not counted as climbing', () => {
    // Ground that wobbles ±2 m along a flat line, every ~25 m.
    const wobble: ElevGrid = { west: 18, south: -34, east: 18.1, north: -34 + 1 * KM, width: 2, height: 41, data: Array.from({ length: 82 }, (_, i) => (Math.floor(i / 2) % 2 ? 4 : 0)) };
    expect(lineStats([[18.05, -34], [18.05, -34 + KM]], wobble).ascentM).toBeLessThan(5);
  });
  test('a single point is zero everything', () => expect(lineStats([[18.05, -34]], ramp)).toEqual({ distanceKm: 0, ascentM: 0 }));
});

describe('profileOf', () => {
  const p = profileOf([[18.05, -34], [18.05, -34 + KM]], ramp, 11);
  test('gives the requested number of evenly spaced samples', () => {
    expect(p).toHaveLength(11);
    expect(p[0].km).toBe(0);
    expect(p[10].km).toBeCloseTo(1, 2);
    expect(p[5].km).toBeCloseTo(0.5, 2);
  });
  test('reads elevation at each sample', () => {
    expect(p[0].m).toBeCloseTo(0, 0);
    expect(p[10].m).toBeCloseTo(100, 0);
    expect(p[5].m).toBeCloseTo(50, 0);
  });
  test('includes the position of each sample', () => expect(p[10].at).toEqual([18.05, expect.closeTo(-34 + KM, 6)]));
});

describe('totals', () => {
  test('counts routes, adds the climb, and counts each area once', () => {
    const hikes = [{ area: 'Table Mountain', stats: { distanceKm: 3, ascentM: 700 } }, { area: 'Table Mountain', stats: { distanceKm: 5, ascentM: 650 } }, { area: 'Ceres', stats: { distanceKm: 8, ascentM: 400 } }];
    expect(totals(hikes)).toEqual({ routes: 3, metresClimbed: 1750, areas: 2 });
  });
});
