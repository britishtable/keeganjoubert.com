import { test, expect } from '@playwright/test';

test('about says who he is, how he works, and how to reach him', async ({ page }) => {
  expect((await page.goto('/about'))?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('About');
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

for (const path of ['/', '/about', '/work/student-trove', '/work/kaapspoor', '/work/trekboard']) {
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
  expect((await request.get('/sitemap-index.xml')).status()).toBe(200);
  const og = await request.get('/og.png');
  expect(og.status()).toBe(200);
  expect(og.headers()['content-type']).toMatch(/image\/png/);
});
