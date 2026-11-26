// Reads Copernicus GLO-30 elevation for a bounding box. Tiles are downloaded once from AWS's public bucket
// (no login, no key) into .cache/dem and read from there afterwards.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fromFile } from 'geotiff';
import type { ElevGrid } from '../src/lib/contours';

const CACHE = join(import.meta.dirname, '..', '.cache', 'dem');
const BUCKET = 'https://copernicus-dem-30m.s3.amazonaws.com';

export type Bbox = [west: number, south: number, east: number, north: number];

function tileName(latFloor: number, lonFloor: number) {
  const ns = latFloor < 0 ? `S${String(-latFloor).padStart(2, '0')}` : `N${String(latFloor).padStart(2, '0')}`;
  const ew = lonFloor < 0 ? `W${String(-lonFloor).padStart(3, '0')}` : `E${String(lonFloor).padStart(3, '0')}`;
  return `Copernicus_DSM_COG_10_${ns}_00_${ew}_00_DEM`;
}

async function tilePath(latFloor: number, lonFloor: number) {
  const name = tileName(latFloor, lonFloor);
  const file = join(CACHE, `${name}.tif`);
  if (!existsSync(file)) {
    mkdirSync(CACHE, { recursive: true });
    const res = await fetch(`${BUCKET}/${name}/${name}.tif`);
    if (!res.ok) throw new Error(`Elevation tile ${name}: HTTP ${res.status}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return file;
}

/** Elevation over `bbox` on a regular grid `cols` wide (rows follow from the aspect ratio). */
export async function readRegion(bbox: Bbox, cols: number): Promise<ElevGrid> {
  const [west, south, east, north] = bbox;
  const midLat = (south + north) / 2;
  const rows = Math.max(2, Math.round(cols * ((north - south) / ((east - west) * Math.cos((midLat * Math.PI) / 180)))));
  const data = new Float32Array(cols * rows);
  const images = new Map<string, Awaited<ReturnType<Awaited<ReturnType<typeof fromFile>>['getImage']>>>();
  const rasters = new Map<string, { values: ArrayLike<number>; w: number; h: number; bbox: number[] }>();

  for (let r = 0; r < rows; r++) {
    const lat = north - ((north - south) * r) / (rows - 1);
    for (let c = 0; c < cols; c++) {
      const lon = west + ((east - west) * c) / (cols - 1);
      const key = `${Math.floor(lat)},${Math.floor(lon)}`;
      let raster = rasters.get(key);
      if (!raster) {
        const tiff = await fromFile(await tilePath(Math.floor(lat), Math.floor(lon)));
        const image = await tiff.getImage();
        images.set(key, image);
        const [values] = (await image.readRasters()) as unknown as [ArrayLike<number>];
        raster = { values, w: image.getWidth(), h: image.getHeight(), bbox: image.getBoundingBox() };
        rasters.set(key, raster);
      }
      const [tw, ts, te, tn] = raster.bbox;
      // Blend the four surrounding cells, so a fine grid doesn't turn the 30 m cells into steps.
      const fx = Math.min(raster.w - 1, Math.max(0, ((lon - tw) / (te - tw)) * (raster.w - 1)));
      const fy = Math.min(raster.h - 1, Math.max(0, ((tn - lat) / (tn - ts)) * (raster.h - 1)));
      const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(x0 + 1, raster.w - 1), y1 = Math.min(y0 + 1, raster.h - 1);
      const tx = fx - x0, ty = fy - y0, v = (x: number, y: number) => raster.values[y * raster.w + x];
      const top = v(x0, y0) * (1 - tx) + v(x1, y0) * tx, bottom = v(x0, y1) * (1 - tx) + v(x1, y1) * tx;
      data[r * cols + c] = Math.max(0, top * (1 - ty) + bottom * ty);
    }
  }
  return { west, south, east, north, width: cols, height: rows, data };
}
