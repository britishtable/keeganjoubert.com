import { test, expect } from '@playwright/test';

// Student Trove: see trove.spec.ts

// KaapSpoor: see spoor.spec.ts

test.describe('TrekBoard demo', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); await page.locator('#trekboard').scrollIntoViewIfNeeded(); });
  const demo = (page: import('@playwright/test').Page) => page.locator('#trekboard [data-demo]');

  async function dropPins(page: import('@playwright/test').Page, n: number) {
    const map = demo(page).locator('.board');
    const box = (await map.boundingBox())!;
    for (let i = 0; i < n; i++) await page.mouse.click(box.x + box.width * (0.2 + i * 0.15), box.y + box.height * (0.3 + (i % 2) * 0.3));
  }

  test('clicking the map drops numbered pins joined by a route, grouped into days', async ({ page }) => {
    await dropPins(page, 4);
    await expect(demo(page).locator('.pin')).toHaveText(['1', '2', '3', '4']);
    expect(await demo(page).locator('.legs').getAttribute('d')).toMatch(/^M/);
    await expect(demo(page).locator('.days li')).toHaveText([/Day 1/, /Day 2/]);
  });

  test('a pin lands where you click', async ({ page }) => {
    const map = demo(page).locator('.board');
    const box = (await map.boundingBox())!;
    await page.mouse.click(box.x + 200, box.y + 150);
    await page.waitForTimeout(300); // let the 0.2 s drop finish
    const pin = (await demo(page).locator('.pin').boundingBox())!;
    // The pin's point is at the bottom centre of its marker.
    expect(Math.abs(pin.x + pin.width / 2 - (box.x + 200))).toBeLessThan(8);
    expect(Math.abs(pin.y + pin.height - (box.y + 150))).toBeLessThan(8);
  });

  test('Enter on the map drops a pin from the keyboard', async ({ page }) => {
    await demo(page).locator('.board').focus();
    await page.keyboard.press('Enter');
    await expect(demo(page).locator('.pin')).toHaveCount(1);
  });

  test('Plan, Record and Look back keep the same pins', async ({ page }) => {
    await dropPins(page, 4);
    const tabs = demo(page).getByRole('tab');
    await expect(tabs).toHaveText(['Plan', 'Record', 'Look back']);
    await tabs.nth(1).click();
    await expect(demo(page).locator('.pin')).toHaveCount(4);
    await expect(demo(page).locator('.recorded')).toBeVisible();
    await tabs.nth(2).click();
    await expect(demo(page).locator('.summary')).toContainText('4 stops');
    await expect(demo(page).locator('.summary')).toContainText('2 days');
  });
});

// Without JavaScript: covered by frame.spec.ts (each phone shows a still and a description).

test('on a phone, swiping up or down over the KaapSpoor chart still scrolls the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#kaapspoor .profile')).toHaveCSS('touch-action', 'pan-y');
});
