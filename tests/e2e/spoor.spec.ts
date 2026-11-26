import { test, expect, type Page } from '@playwright/test';

const app = (page: Page) => page.locator('#kaapspoor .phone .ks');
test.beforeEach(async ({ page }) => { await page.goto('/'); await page.locator('#kaapspoor').scrollIntoViewIfNeeded(); });

// Distance from the map's position dot to the nearest point of the drawn route.
const dotOffRoute = (page: Page) => app(page).evaluate(root => {
  const dot = root.querySelector<SVGCircleElement>('.map .dot')!, route = root.querySelector<SVGPathElement>('.map .route')!;
  const x = +dot.getAttribute('cx')!, y = +dot.getAttribute('cy')!;
  let best = Infinity;
  for (let l = 0; l <= route.getTotalLength(); l += 1) { const p = route.getPointAtLength(l); best = Math.min(best, Math.hypot(p.x - x, p.y - y)); }
  return best;
});

test('it is KaapSpoor\'s route page for Platteklip Gorge, with the real facts', async ({ page }) => {
  await expect(app(page).locator('.appbar h3')).toHaveText('Platteklip Gorge');
  await expect(app(page).locator('.crumbs')).toHaveText('Peninsula / Table Mountain / Front Face');
  await expect(app(page).locator('.facts')).toContainText('Grade');
  await expect(app(page).locator('.facts')).toContainText('680 m');
  await expect(app(page).locator('.map img')).toBeVisible();
});

test('scrubbing the profile moves the dot along the route on the map', async ({ page }) => {
  const chart = app(page).locator('.profile');
  const box = (await chart.boundingBox())!;
  for (const f of [0.02, 0.5, 0.98]) {
    await page.mouse.move(box.x + box.width * f, box.y + box.height / 2);
    expect(await dotOffRoute(page)).toBeLessThan(3);
  }
  await expect(app(page).locator('[data-readout="distance"]')).toHaveText(/^2\.[0-1] km$/);
  await expect(app(page).locator('[data-readout="elevation"]')).toHaveText(/^1,0[5-9]\d m$/);
});

test('the slider works from the keyboard', async ({ page }) => {
  const slider = app(page).getByRole('slider');
  await slider.focus();
  await expect(app(page).locator('[data-readout="elevation"]')).toHaveText(/^3[6-9]\d m$/);
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  expect(Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThan(0.1);
  await page.keyboard.press('End');
  await expect(app(page).locator('[data-readout="distance"]')).toHaveText(/^2\.[0-1] km$/);
  expect(await dotOffRoute(page)).toBeLessThan(3);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('the map is there too', async ({ page }) => {
    await page.goto('/');
    await page.locator('#kaapspoor').scrollIntoViewIfNeeded();
    await expect(app(page).locator('.map img')).toBeVisible();
  });
});
