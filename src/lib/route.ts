export type Point = [x: number, y: number];

const r = (n: number) => Math.round(n * 10) / 10;

/**
 * One continuous path through every point, in order. Each gap is a curve that swings out to alternate sides,
 * so it reads like a trail rather than a straight line, while still passing exactly through each point.
 */
export function routePath(points: Point[], boundsX?: [min: number, max: number]): string {
  // A curve never leaves its control points, so keeping those in bounds keeps the line on screen.
  const cx = (x: number) => (boundsX ? Math.min(boundsX[1], Math.max(boundsX[0], x)) : x);
  let d = `M${r(points[0][0])},${r(points[0][1])}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    const dy = y1 - y0, swing = (i % 2 ? 1 : -1) * Math.min(160, Math.abs(dy) * 0.35);
    d += ` C${r(cx(x0 + swing))},${r(y0 + dy * 0.4)} ${r(cx(x1 - swing))},${r(y1 - dy * 0.4)} ${r(x1)},${r(y1)}`;
  }
  return d;
}

/**
 * How much of the path to draw so its tip reaches height `y`: the furthest sampled length whose point is at or
 * above `y`. `samples` are [length, y] pairs along the path. Never decreases as `y` grows.
 */
export function lengthAtY(samples: [length: number, y: number][], y: number): number {
  let best = 0;
  for (const [len, sy] of samples) if (sy <= y && len > best) best = len;
  return best;
}

/** Colour stops for a top-to-bottom gradient: each section's colour starts at its top. */
export function gradientStops(sections: { color: string; top: number }[], height: number) {
  return sections.map(s => ({ color: s.color, offset: Math.min(1, Math.max(0, s.top / height)) }));
}
