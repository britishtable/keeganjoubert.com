import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

for (const path of ['/', '/about', '/work/student-trove', '/work/kaapspoor', '/work/trekboard']) {
  test(`${path} never scrolls sideways on a phone`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

test('the route line stays on screen on a phone', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.querySelector('#route path')?.getAttribute('d'));
  const box = await page.locator("#route path").evaluate(p => { const b = (p as SVGPathElement).getBBox(); return { x: b.x, width: b.width }; });
  expect(box.x).toBeGreaterThanOrEqual(-4);
  expect(box.x + box.width).toBeLessThanOrEqual(394);
});

test('the demos work by touch', async ({ page }) => {
  await page.goto('/');
  await page.locator('#student-trove .st').getByRole('tab', { name: 'Timetable' }).tap();
  await page.locator('#student-trove .st').getByRole('button', { name: 'Scan a timetable' }).tap();
  await page.locator('#student-trove .st').getByRole('button', { name: /Import 11 classes/ }).tap();
  await expect(page.locator('#student-trove .grid .cls').first()).toBeVisible();
  const map = page.locator('#trekboard .tb .map');
  await map.scrollIntoViewIfNeeded();
  const b = (await map.boundingBox())!;
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  await expect(page.locator('#trekboard .tb .map .pin')).toHaveCount(11);
});
