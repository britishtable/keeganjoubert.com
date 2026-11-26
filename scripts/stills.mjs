// npm run stills — screenshots each demo's live screen (inside the phone) for the no-JavaScript fallback.
// Needs a running preview: npm run build && npx astro preview --port 4330
import { chromium } from '@playwright/test';
import { join } from 'node:path';

const OUT = join(import.meta.dirname, '..', 'src', 'assets', 'demos');
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2 });
await p.goto(process.env.STILLS_URL ?? 'http://localhost:4330/');
for (const [id, name] of [['student-trove', 'trove'], ['kaapspoor', 'spoor'], ['trekboard', 'trek']]) {
  const screen = p.locator(`#${id} .phone > .screen > .live`);
  await screen.scrollIntoViewIfNeeded();
  await p.waitForTimeout(400);
  await p.evaluate(sel => window.dispatchEvent(new CustomEvent('demo:still', { detail: sel })), id); // demos may set up a nice state
  await p.waitForTimeout(400);
  await screen.screenshot({ path: join(OUT, `${name}-still.png`) });
  console.log(`still: ${name}`);
}
await b.close();
