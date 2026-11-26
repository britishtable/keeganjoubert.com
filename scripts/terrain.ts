// npm run terrain — draws the hero's contour lines from real elevation and keeps a small grid for later use.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { contoursToSvg } from '../src/lib/contours';
import { readRegion, type Bbox } from './dem';

// Table Mountain, Lion's Head, Devil's Peak and the Twelve Apostles.
const PENINSULA: Bbox = [18.33, -34.02, 18.48, -33.9];
const OUT = join(import.meta.dirname, '..', 'src', 'assets', 'terrain');

const grid = await readRegion(PENINSULA, 360);
mkdirSync(OUT, { recursive: true });
// Colours are baked in so the file can be used as a plain, cacheable <img>.
const STYLE = '<style>path{fill:none;stroke:#2c3c46;stroke-width:1}path.major{stroke:#3d5260;stroke-width:1.3}</style>';
const svg = contoursToSvg(grid.data, grid.width, grid.height, { levels: 36, majorEvery: 5, floor: 60, viewBox: [1440, Math.round((1440 * grid.height) / grid.width)] });
writeFileSync(join(OUT, 'peninsula.svg'), svg.replace(/^(<svg[^>]*>)/, `$1${STYLE}`));
writeFileSync(join(OUT, 'peninsula-elev.json'), JSON.stringify({ ...grid, data: Array.from(grid.data, v => Math.round(v)) }));
console.log(`terrain: ${grid.width}×${grid.height}, ${Math.round(Math.max(...Array.from(grid.data)))} m highest`);
