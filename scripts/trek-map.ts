// npm run trek-map — renders the sample trip's map once from OpenFreeMap (the tiles TrekBoard uses) and saves the
// exact bounds, so the demo can place pins without loading a map library. Committed; the site never fetches tiles.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import trip from '../src/data/trek-trip.json' with { type: 'json' };

// Rendered larger than any screen shows, with the stops kept to the middle, so cropping never hides one.
const W = 360, H = 600, ROOT = join(import.meta.dirname, '..');
const lons = trip.places.map(p => p.at[0]), lats = trip.places.map(p => p.at[1]);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 4 });
await page.setContent(`<!doctype html><html><head>
<link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet">
<script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
<style>html,body,#m{margin:0;width:100%;height:100%}</style></head><body><div id="m"></div></body></html>`);
const bounds = await page.evaluate(async ([w, s, e, n]) => {
  const map = new (window as any).maplibregl.Map({ container: 'm', style: 'https://tiles.openfreemap.org/styles/liberty', attributionControl: false, interactive: false, fadeDuration: 0 });
  await new Promise(r => map.once('load', r));
  map.fitBounds([[w, s], [e, n]], { padding: { top: 80, bottom: 130, left: 72, right: 72 }, duration: 0 });
  await new Promise(r => map.once('idle', r));
  const b = map.getBounds();
  return { west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() };
}, [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)]);
await page.waitForTimeout(500);
await page.screenshot({ path: join(ROOT, 'src', 'assets', 'demos', 'trek-map.png') });
writeFileSync(join(ROOT, 'src', 'data', 'trek-map.json'), JSON.stringify({ width: W, height: H, view: bounds }, null, 2) + '\n');
await browser.close();
console.log('trek map:', bounds);
