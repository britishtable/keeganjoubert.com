import { test, expect } from '@playwright/test';

test('about says who he is, how he works, and how to reach him', async ({ page }) => {
  expect((await page.goto('/about'))?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('About Keegan Joubert');
  const main = page.locator('main');
  await expect(main).toContainText("I build the one I'd want");
  for (const interest of ['tennis', 'guitar', 'music', 'indoor bouldering']) await expect(main).toContainText(interest);
  await expect(main.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/in/keegan-joubert-63a209301');
  await expect(main.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/britishtable');
});

test('writing does not exist yet, and nothing links to it', async ({ page, request }) => {
  expect((await request.get('/writing')).status()).toBe(404);
  await page.goto('/');
  await expect(page.locator('a[href^="/writing"]')).toHaveCount(0);
});

test('a missing page gets a proper not-found page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Off the path');
  await expect(page.getByRole('link', { name: 'Back to the start' })).toHaveAttribute('href', '/');
});

for (const path of ['/', '/about', '/work/student-trove', '/work/spoorsny', '/work/trekboard']) {
  test(`${path} has a title, description, canonical URL and share image`, async ({ page }) => {
    await page.goto(path);
    expect(await page.title()).toMatch(/Keegan Joubert/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://keeganjoubert.com${path === '/' ? '/' : path}`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://keeganjoubert.com/og.png');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/);
  });
}

test('there is a sitemap and the share image exists', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  expect(locs).toEqual(['/', '/about', '/work/spoorsny', '/work/student-trove', '/work/trekboard'].map(p => `https://keeganjoubert.com${p}`));
  expect(xml.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)).toHaveLength(5);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://keeganjoubert.com/sitemap.xml');
  const og = await request.get('/og.png');
  expect(og.status()).toBe(200);
  expect(og.headers()['content-type']).toMatch(/image\/png/);
});

for (const [path, type] of [['/', 'Person'], ['/about', 'Person'], ['/work/student-trove', 'SoftwareApplication'], ['/work/spoorsny', 'SoftwareApplication']] as const) {
  test(`${path} carries one block of structured data, a ${type}`, async ({ page }) => {
    await page.goto(path);
    const blocks = page.locator('script[type="application/ld+json"]');
    await expect(blocks).toHaveCount(1);
    const data = JSON.parse((await blocks.textContent())!);
    const first = data['@graph']?.[0] ?? data;
    expect(first['@type']).toBe(type);
    const person = type === 'Person' ? first : first.author;
    expect(person['@id']).toBe('https://keeganjoubert.com/#person');
  });
}
