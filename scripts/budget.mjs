// npm run budget — weighs the home page as a visitor first gets it, and every lazy image once scrolled to.
// Limits: everything before interaction ≤ 400 KB compressed; each lazy image ≤ 120 KB. Run against a preview:
// npm run build && npx astro preview --port 4340, then npm run budget (or BUDGET_URL=... npm run budget).
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const URL = process.env.BUDGET_URL ?? 'http://localhost:4340/';
const LIMIT = Number(process.env.BUDGET_KB ?? 400) * 1024, IMAGE_LIMIT = 120 * 1024;
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true });
const sizes = new Map();
// Sizes as sent over the wire: text files gzipped (as Cloudflare does), images as they are.
p.on('response', async r => {
  try {
    const body = await r.body();
    const text = /text|javascript|json|svg|css|html/.test(r.headers()['content-type'] ?? '');
    sizes.set(r.url(), text ? gzipSync(body).length : body.length);
  } catch {}
});
await p.goto(URL, { waitUntil: 'networkidle' });
await p.waitForTimeout(800);
const initial = [...sizes.values()].reduce((a, c) => a + c, 0);
const before = new Set(sizes.keys());
for (let y = 0; y < 12; y++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(250); }
await p.waitForLoadState('networkidle');
const lazy = [...sizes].filter(([u]) => !before.has(u) && /\.(webp|avif|png|jpe?g|svg)(\?|$)/.test(u));
await b.close();
const kb = n => `${(n / 1024).toFixed(0)} KB`;
console.log(`Before interaction: ${kb(initial)} (limit ${kb(LIMIT)})`);
for (const [u, s] of lazy) console.log(`  lazy ${kb(s)}  ${u.replace(URL, '/')}`);
const heavy = lazy.filter(([, s]) => s > IMAGE_LIMIT);
if (initial > LIMIT || heavy.length) { console.error(`Over budget${heavy.length ? `: ${heavy.length} lazy image(s) over ${kb(IMAGE_LIMIT)}` : ''}`); process.exit(1); }
console.log('Within budget.');
