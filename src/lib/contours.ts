import { contours as d3contours } from 'd3-contour';
import { geoIdentity, geoPath } from 'd3-geo';

/** An elevation grid in metres. Row 0 is the north edge, column 0 the west edge. */
export interface ElevGrid {
  west: number;
  south: number;
  east: number;
  north: number;
  width: number;
  height: number;
  data: ArrayLike<number>;
}

interface SvgOptions {
  levels: number;
  majorEvery: number;
  viewBox: [number, number];
  /** Leave out ground below this height (e.g. a city, which surface elevation shows as noise). */
  floor?: number;
}

/** Contour lines for a grid, as an SVG string sized to `viewBox`. Empty levels are left out. */
export function contoursToSvg(grid: ArrayLike<number>, width: number, height: number, opts: SvgOptions): string {
  const values = Array.from(grid);
  let lo = Infinity, hi = -Infinity;
  for (const v of values) { if (v < lo) lo = v; if (v > hi) hi = v; }
  // Spacing comes from the whole range, so lines keep their height interval; the floor only drops the low ones.
  const thresholds = Array.from({ length: opts.levels }, (_, k) => lo + ((hi - lo) * (k + 0.5)) / opts.levels)
    .filter(v => opts.floor === undefined || v >= opts.floor);
  const [vw, vh] = opts.viewBox;
  // One decimal place is far below a pixel, and roughly halves the file.
  const path = geoPath(geoIdentity().scale(vw / width)).digits(1);
  const lines = d3contours().size([width, height]).thresholds(thresholds)(values)
    .map(c => path(c))
    .filter((d): d is string => !!d);
  const body = lines.map((d, i) => `<path class="${i % opts.majorEvery === 0 ? 'c major' : 'c'}" d="${d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
}

/** Elevation at a point, blended from the four nearest grid cells. Points outside the grid use its edge. */
export function sampleElevation(grid: ElevGrid, lon: number, lat: number): number {
  const fx = ((lon - grid.west) / (grid.east - grid.west)) * (grid.width - 1);
  const fy = ((grid.north - lat) / (grid.north - grid.south)) * (grid.height - 1);
  const x = Math.min(Math.max(fx, 0), grid.width - 1);
  const y = Math.min(Math.max(fy, 0), grid.height - 1);
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, grid.width - 1), y1 = Math.min(y0 + 1, grid.height - 1);
  const tx = x - x0, ty = y - y0;
  const at = (cx: number, cy: number) => grid.data[cy * grid.width + cx];
  const top = at(x0, y0) * (1 - tx) + at(x1, y0) * tx;
  const bottom = at(x0, y1) * (1 - tx) + at(x1, y1) * tx;
  return top * (1 - ty) + bottom * ty;
}
