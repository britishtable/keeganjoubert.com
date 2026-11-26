import { test, expect } from '@playwright/test';

const toSection = (id: string) => `document.getElementById('${id}').scrollIntoView({ block: 'start' })`;

test('hidden over the hero, shown once you scroll past most of it', async ({ page }) => {
  await page.goto('/');
  const trail = page.locator('nav.trail');
  await expect(trail).toHaveCSS('opacity', '0');
  await page.evaluate(() => window.scrollTo(0, innerHeight * 0.8));
  await expect(trail).toHaveCSS('opacity', '1');
});

test('lists the sections top to bottom, like the page', async ({ page }) => {
  await page.goto('/');
  const dots = page.locator('nav.trail a');
  await expect(dots).toHaveCount(5);
  const labels = await dots.evaluateAll(as => as.map(a => a.getAttribute('aria-label')));
  expect(labels).toEqual(['Top', 'Student Trove', 'KaapSpoor', 'TrekBoard', 'Mountains']);
  const ys = await dots.evaluateAll(as => as.map(a => a.getBoundingClientRect().top));
  expect([...ys].sort((a, b) => a - b)).toEqual(ys);
});

test('marks where you are', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(toSection('kaapspoor'));
  await expect(page.locator('nav.trail a[aria-current="location"]')).toHaveAttribute('aria-label', 'KaapSpoor');
  await page.evaluate(toSection('mountains'));
  await expect(page.locator('nav.trail a[aria-current="location"]')).toHaveAttribute('aria-label', 'Mountains');
});

test('clicking a dot takes you there', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, innerHeight));
  await page.locator('nav.trail a[aria-label="TrekBoard"]').click();
  await expect.poll(() => page.locator('#trekboard').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(40);
});

test('reachable by keyboard', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, innerHeight));
  await page.locator('nav.trail a').first().focus();
  await expect(page.locator('nav.trail a').first()).toBeFocused();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('it stays out of the way', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, innerHeight * 2));
    await expect(page.locator('nav.trail')).toBeHidden();
  });
});

test('while hidden it takes no keyboard focus', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-trailhead]').focus();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('nav.trail'))).toBe(false);
  }
});
