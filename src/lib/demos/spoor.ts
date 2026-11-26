// The KaapSpoor demo's map: place real coordinates on the map image.
export interface Bbox { west: number; south: number; east: number; north: number }

/** [lon, lat] → [x, y] on a map of `size` covering `bbox` (north up). */
export function projectToMap([lon, lat]: [number, number], b: Bbox, [w, h]: [number, number]): [number, number] {
  return [((lon - b.west) / (b.east - b.west)) * w, ((b.north - lat) / (b.north - b.south)) * h];
}
