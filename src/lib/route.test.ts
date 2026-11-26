import { describe, expect, test } from 'vitest';
import { gradientStops, lengthAtY, routePath } from './route';

describe('routePath', () => {
  const d = routePath([[40, 100], [60, 600], [500, 1400]]);
  test('starts exactly at the first point', () => expect(d.startsWith('M40,100 ')).toBe(true));
  test('ends exactly at the last point', () => expect(d.endsWith(' 500,1400')).toBe(true));
  test('passes through every point in between', () => expect(d).toMatch(/ 60,600 C/));
  test('uses one curve per gap', () => expect(d.match(/C/g)).toHaveLength(2));
  test('keeps every curve inside the given horizontal bounds', () => {
    const narrow = routePath([[20, 100], [24, 900], [30, 1700]], [6, 384]);
    const xs = [...narrow.matchAll(/(-?[\d.]+),-?[\d.]+/g)].map(m => Number(m[1]));
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(6);
    expect(Math.max(...xs)).toBeLessThanOrEqual(384);
    expect(narrow.endsWith(' 30,1700')).toBe(true);
  });
  test('a single point is just a move', () => expect(routePath([[1, 2]])).toBe('M1,2'));
});

describe('lengthAtY', () => {
  // [length along the path, y] samples, as the browser would give them.
  const samples: [number, number][] = [[0, 100], [50, 140], [100, 190], [150, 180], [200, 260]];
  test('nothing is drawn above the start', () => expect(lengthAtY(samples, 50)).toBe(0));
  test('everything is drawn below the end', () => expect(lengthAtY(samples, 999)).toBe(200));
  test('draws as far as the last point at or above the target', () => expect(lengthAtY(samples, 185)).toBe(150));
  test('never goes backwards as the target moves down', () => {
    let last = 0;
    for (let y = 0; y < 300; y += 5) { const l = lengthAtY(samples, y); expect(l).toBeGreaterThanOrEqual(last); last = l; }
  });
});

describe('gradientStops', () => {
  const stops = gradientStops([{ color: 'a', top: 0 }, { color: 'b', top: 900 }, { color: 'c', top: 1800 }], 3600);
  test('one stop per section', () => expect(stops.map(s => s.color)).toEqual(['a', 'b', 'c']));
  test('offsets are fractions of the page, in order', () => {
    expect(stops.map(s => s.offset)).toEqual([0, 0.25, 0.5]);
  });
  test('offsets stay within 0 and 1', () => {
    const odd = gradientStops([{ color: 'a', top: -50 }, { color: 'b', top: 5000 }], 1000);
    expect(odd.map(s => s.offset)).toEqual([0, 1]);
  });
});
