import { test, expect, type Page } from '@playwright/test';

const app = (page: Page) => page.locator('#trekboard .phone .tb');
test.beforeEach(async ({ page }) => { await page.goto('/'); await page.locator('#trekboard').scrollIntoViewIfNeeded(); });

test('it is the trip screen: trip name, Map / List / Today, and the sample trip\'s stops on a real map', async ({ page }) => {
  await expect(app(page).locator('.appbar .trip')).toHaveText('Cape Town long weekend');
  await expect(app(page).getByRole('tab')).toHaveText(['Map', 'List', 'Today']);
  await expect(app(page).locator('.map img')).toBeVisible();
  await expect(app(page).locator('.map .pin')).toHaveCount(10);
});

test('tapping the map adds a numbered stop to the selected day, where you tapped', async ({ page }) => {
  await app(page).getByRole('radio', { name: 'Day 3' }).check();
  const map = app(page).locator('.map');
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.45);
  await page.waitForTimeout(250);
  const pins = app(page).locator('.map .pin');
  await expect(pins).toHaveCount(11);
  const pin = (await pins.last().boundingBox())!;
  expect(Math.abs(pin.x + pin.width / 2 - (box.x + box.width * 0.6))).toBeLessThan(8);
  await expect(pins.last()).toHaveText('3');
});

test('List shows the same stops by day', async ({ page }) => {
  await app(page).getByRole('tab', { name: 'List' }).click();
  await expect(app(page).locator('.list h4')).toHaveText([/Day 1/, /Day 2/, /Day 3/]);
  await expect(app(page).locator('.list li')).toHaveCount(10);
  await expect(app(page).locator('.list')).toContainText('Bo-Kaap');
});

test('Today: tick stops off and the count follows', async ({ page }) => {
  await app(page).getByRole('tab', { name: 'Today' }).click();
  await expect(app(page).locator('.today .summary')).toHaveText('Day 1 · Fri 9 Oct · 0 of 4 visited');
  await app(page).getByRole('checkbox', { name: 'Visited Bo-Kaap' }).check();
  await expect(app(page).locator('.today .summary')).toHaveText('Day 1 · Fri 9 Oct · 1 of 4 visited');
  await app(page).getByRole('combobox', { name: 'Day' }).selectOption('d2');
  await expect(app(page).locator('.today .summary')).toHaveText('Day 2 · Sat 10 Oct · 0 of 4 visited');
});

test('from the keyboard: Enter on the map adds a stop', async ({ page }) => {
  await app(page).locator('.map').focus();
  await page.keyboard.press('Enter');
  await expect(app(page).locator('.map .pin')).toHaveCount(11);
});

test('quick taps add one stop each, never duplicates', async ({ page }) => {
  const box = (await app(page).locator('.map').boundingBox())!;
  for (let i = 0; i < 4; i++) await page.mouse.click(box.x + 60 + i * 30, box.y + 120);
  await expect(app(page).locator('.map .pin')).toHaveCount(14);
});
