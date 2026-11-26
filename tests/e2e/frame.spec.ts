import { test, expect } from '@playwright/test';

const APPS = [
  ['student-trove', 'https://studenttrove.co.za/apps/student-trove/'],
  ['kaapspoor', 'https://britishtable.github.io/KaapSpoor/'],
  ['trekboard', 'https://britishtable.github.io/TrekBoard/'],
] as const;

test('each demo sits in one phone, with a link to the real app', async ({ page }) => {
  await page.goto('/');
  for (const [id, href] of APPS) {
    const phone = page.locator(`#${id} .phone`);
    await expect(phone).toHaveCount(1);
    await expect(phone.locator('.status')).toContainText('9:41');
    const link = page.locator(`#${id} .under a`);
    await expect(link).toHaveText('Open the real app ↗');
    await expect(link).toHaveAttribute('href', href);
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('there is no phone inside the phone: the screen becomes a full-width card', async ({ page }) => {
    await page.goto('/');
    for (const [id] of APPS) {
      const phone = page.locator(`#${id} .phone`);
      await expect(phone).toHaveCSS('padding-top', '0px');
      const box = (await phone.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
      expect(box.width).toBeGreaterThan(300);
    }
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('each phone shows a still of the app and says what it does', async ({ page }) => {
    await page.goto('/');
    for (const [id] of APPS) {
      const still = page.locator(`#${id} .phone .still img`);
      await expect(still).toBeVisible();
      await expect(still).toHaveAttribute('alt', /.{20,}/);
    }
  });
});
