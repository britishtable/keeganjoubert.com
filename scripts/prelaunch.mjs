// npm run prelaunch — fails if anything still marked for Keegan would ship in the built site.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = join(import.meta.dirname, '..', 'dist');
const files = [];
const walk = dir => { for (const f of readdirSync(dir)) { const p = join(dir, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } };
walk(DIST);
const hits = files.flatMap(f => (readFileSync(f, 'utf8').match(/TODO\([^)]*\)[^<\-]{0,60}/g) ?? []).map(m => `${f.slice(DIST.length + 1)}: ${m.trim()}`));
if (hits.length) { console.error(`Not ready to launch — ${hits.length} TODO(s) in the built site:\n${hits.join('\n')}`); process.exit(1); }
console.log(`Ready: ${files.length} pages, no TODOs.`);
