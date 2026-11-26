import { describe, expect, test } from 'vitest';
import { contoursToSvg, sampleElevation, type ElevGrid } from './contours';

// A cone: 1000 m in the middle, falling to 0 at the edges.
function cone(size: number) {
  const data = new Float32Array(size * size);
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    data[y * size + x] = Math.max(0, 1000 * (1 - Math.hypot(x - c, y - c) / c));
  }
  return data;
}

describe('contoursToSvg', () => {
  const svg = contoursToSvg(cone(60), 60, 60, { levels: 20, majorEvery: 5, viewBox: [600, 600] });
  const paths = [...svg.matchAll(/<path [^>]*class="([^"]+)"/g)].map(m => m[1]);

  test('draws one line per level that exists', () => expect(paths.length).toBeGreaterThanOrEqual(10));
  test('every fifth line is a major one', () => {
    paths.forEach((cls, i) => expect(cls.includes('major')).toBe(i % 5 === 0));
  });
  test('scales to the requested view box', () => expect(svg).toMatch(/viewBox="0 0 600 600"/));
  test('keeps coordinates to one decimal place', () => {
    const numbers = svg.match(/-?\d+\.\d+/g) ?? [];
    expect(numbers.length).toBeGreaterThan(0);
    for (const n of numbers) expect(n.split('.')[1].length).toBeLessThanOrEqual(1);
  });
  test('starts above a floor height, leaving out the low ground', () => {
    const all = contoursToSvg(cone(60), 60, 60, { levels: 20, majorEvery: 5, viewBox: [600, 600] });
    const high = contoursToSvg(cone(60), 60, 60, { levels: 20, majorEvery: 5, viewBox: [600, 600], floor: 500 });
    const count = (s: string) => (s.match(/<path /g) ?? []).length;
    expect(count(high)).toBeLessThan(count(all));
    expect(count(high)).toBeGreaterThan(0);
  });
  test('is well-formed SVG', () => {
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg.trim().endsWith('</svg>')).toBe(true);
    expect(svg).not.toMatch(/NaN/);
  });
});

describe('sampleElevation', () => {
  // 2×2 grid covering lon 18..19, lat -34..-33. Row 0 is the north edge.
  const grid: ElevGrid = { west: 18, south: -34, east: 19, north: -33, width: 2, height: 2, data: [10, 20, 30, 40] };

  test('returns the corner values at the corners', () => {
    expect(sampleElevation(grid, 18, -33)).toBeCloseTo(10);
    expect(sampleElevation(grid, 19, -33)).toBeCloseTo(20);
    expect(sampleElevation(grid, 18, -34)).toBeCloseTo(30);
    expect(sampleElevation(grid, 19, -34)).toBeCloseTo(40);
  });
  test('blends between them in the middle', () => expect(sampleElevation(grid, 18.5, -33.5)).toBeCloseTo(25));
  test('clamps points outside the grid to its edge', () => expect(sampleElevation(grid, 17, -32)).toBeCloseTo(10));
});
