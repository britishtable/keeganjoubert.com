import { describe, expect, test } from 'vitest';
import { projectToMap } from './spoor';

describe('projectToMap', () => {
  const bbox = { west: 18.4, south: -33.97, east: 18.42, north: -33.95 };
  const size: [number, number] = [400, 300];
  test('puts the corners on the corners', () => {
    expect(projectToMap([18.4, -33.95], bbox, size)).toEqual([0, 0]);
    expect(projectToMap([18.42, -33.97], bbox, size)).toEqual([400, 300]);
  });
  test('puts the middle in the middle', () => {
    const [x, y] = projectToMap([18.41, -33.96], bbox, size);
    expect(x).toBeCloseTo(200);
    expect(y).toBeCloseTo(150);
  });
});
