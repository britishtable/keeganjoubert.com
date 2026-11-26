import { describe, expect, test } from 'vitest';
import { gpxToLine, simplify, routeThrough, type PathNetwork } from './lines';

describe('gpxToLine', () => {
  const gpx = `<?xml version="1.0"?><gpx><trk><trkseg>
    <trkpt lat="-33.95" lon="18.40"><ele>350</ele><time>2026-08-06T07:00:00Z</time></trkpt>
    <trkpt lat="-33.951" lon="18.401"><time>2026-08-06T07:05:00Z</time></trkpt>
  </trkseg></trk></gpx>`;
  test('reads track points as [lon, lat]', () => expect(gpxToLine(gpx)).toEqual([[18.4, -33.95], [18.401, -33.951]]));
  test('reads route points too', () => {
    expect(gpxToLine('<gpx><rte><rtept lat="-34" lon="18"/><rtept lon="18.1" lat="-34.1"/></rte></gpx>')).toEqual([[18, -34], [18.1, -34.1]]);
  });
  test('keeps nothing but positions (no times)', () => expect(JSON.stringify(gpxToLine(gpx))).not.toMatch(/2026|07:00/));
});

describe('simplify', () => {
  test('drops points that sit on a straight line', () => {
    const line: [number, number][] = [[18, -34], [18.0005, -34], [18.001, -34], [18.0015, -34], [18.002, -34]];
    expect(simplify(line, 5)).toEqual([[18, -34], [18.002, -34]]);
  });
  test('keeps a real bend', () => {
    const line: [number, number][] = [[18, -34], [18.001, -33.999], [18.002, -34]];
    expect(simplify(line, 5)).toHaveLength(3);
  });
  test('keeps the ends of short lines', () => expect(simplify([[18, -34], [18.1, -34]], 5)).toEqual([[18, -34], [18.1, -34]]));
});

describe('routeThrough', () => {
  // A square of paths with a long way round and a short way:  A-B-C on top, A-D-C below via a detour.
  const net: PathNetwork = {
    nodes: { a: [18, -34], b: [18.01, -34], c: [18.02, -34], d: [18.01, -34.03] },
    edges: [['a', 'b'], ['b', 'c'], ['a', 'd'], ['d', 'c']],
  };
  test('takes the shortest way along paths between points', () => {
    expect(routeThrough(net, [[18, -34], [18.02, -34]])).toEqual([[18, -34], [18.01, -34], [18.02, -34]]);
  });
  test('goes through every via point in order', () => {
    expect(routeThrough(net, [[18, -34], [18.01, -34.03], [18.02, -34]])).toEqual([[18, -34], [18.01, -34.03], [18.02, -34]]);
  });
  test('snaps points to the nearest path node', () => {
    expect(routeThrough(net, [[18.0001, -34.0001], [18.0199, -34]])).toEqual([[18, -34], [18.01, -34], [18.02, -34]]);
  });
  test('snaps to the main network, not a stray fragment that happens to be closer', () => {
    const withStray: PathNetwork = {
      nodes: { ...net.nodes, s1: [18.00001, -34.00001], s2: [18.00002, -34.00002] },
      edges: [...net.edges, ['s1', 's2']],
    };
    expect(routeThrough(withStray, [[18.00001, -34.00001], [18.02, -34]])).toEqual([[18, -34], [18.01, -34], [18.02, -34]]);
  });
  test('still routes on a second network of real size (like Lion\'s Head, joined to the rest only by roads)', () => {
    const two: PathNetwork = {
      nodes: { ...net.nodes, x: [18.5, -34], y: [18.51, -34], z: [18.52, -34] },
      edges: [...net.edges, ['x', 'y'], ['y', 'z']],
    };
    expect(routeThrough(two, [[18.5, -34], [18.52, -34]])).toEqual([[18.5, -34], [18.51, -34], [18.52, -34]]);
  });
  test('says so when points are not connected', () => {
    const split: PathNetwork = { nodes: { a: [18, -34], b: [18.5, -34] }, edges: [] };
    expect(() => routeThrough(split, [[18, -34], [18.5, -34]])).toThrow(/no path/i);
  });
});
