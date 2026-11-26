import { test, expect } from '@playwright/test';

test('home loads in English with Geist on the dark background', async ({ page }) => {
  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const h1Font = await page.locator('h1').first().evaluate(e => getComputedStyle(e).fontFamily);
  expect(h1Font).toMatch(/^"?Geist/);
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe('rgb(13, 18, 21)');
});

test('top bar links to Work, Mountains and About and is not sticky', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('header.top');
  for (const name of ['Work', 'Mountains', 'About']) await expect(bar.getByRole('link', { name })).toBeVisible();
  const pos = await bar.evaluate(e => getComputedStyle(e).position);
  expect(['static', 'absolute', 'relative']).toContain(pos);
});

test('footer credits the map and elevation data', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('footer');
  await expect(footer).toContainText('OpenStreetMap');
  await expect(footer).toContainText('Copernicus');
});
