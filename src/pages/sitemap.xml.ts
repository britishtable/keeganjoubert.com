// /sitemap.xml: every public page with the date its source last changed (from git; today if git can't say).
import { execFileSync } from 'node:child_process';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SHARED = ['src/layouts', 'src/components', 'src/styles', 'src/data'];

function lastmod(paths: string[]): string {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...paths], { encoding: 'utf8' }).trim();
    if (out) return out.slice(0, 10);
  } catch { /* no git here: fall through */ }
  return new Date().toISOString().slice(0, 10);
}

export const GET: APIRoute = async ({ site }) => {
  const work = await getCollection('work');
  const pages = [
    { path: '/', sources: ['src/pages/index.astro', ...SHARED] },
    { path: '/about', sources: ['src/pages/about.astro', 'src/layouts'] },
    ...work.map(entry => ({ path: `/work/${entry.id}`, sources: [`src/content/work/${entry.id}.md`, 'src/pages/work', 'src/layouts'] })),
  ];
  const urls = pages.map(p => `  <url><loc>${new URL(p.path, site)}</loc><lastmod>${lastmod(p.sources)}</lastmod></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
