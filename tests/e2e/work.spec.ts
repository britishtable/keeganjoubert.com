import { test, expect } from '@playwright/test';

const WORK = [['student-trove', 'Student Trove'], ['kaapspoor', 'KaapSpoor'], ['trekboard', 'TrekBoard']] as const;
const BANNED = [/routes i found/i, /\bjourney/i, /find my way/i, /where i find/i, /passionate/i, /cutting-edge/i];

for (const [slug, name] of WORK) {
  test(`${name} case study`, async ({ page, request }) => {
    const res = await page.goto(`/work/${slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(name);
    // The icon and title carry over from the home page.
    await expect(page.locator('.head img')).toHaveCSS('view-transition-name', `icon-${slug}`);
    await expect(page.locator('h1')).toHaveCSS('view-transition-name', `title-${slug}`);
    await page.goto('/');
    await expect(page.locator(`#${slug} h2 img`)).toHaveCSS('view-transition-name', `icon-${slug}`);
    await page.goto(`/work/${slug}`);
    const text = await page.locator('main').innerText();
    for (const phrase of BANNED) expect(text).not.toMatch(phrase);
    for (const href of await page.locator('main a[href^="http"]').evaluateAll(as => as.map(a => (a as HTMLAnchorElement).href))) {
      const r = await request.get(href, { headers: { 'user-agent': 'Mozilla/5.0' } });
      expect(r.status(), href).toBeLessThan(400);
    }
  });
}

test('the case study button on the home page opens the case study', async ({ page }) => {
  await page.goto('/');
  await page.locator('#kaapspoor').getByRole('link', { name: 'Case study →' }).click();
  await expect(page).toHaveURL(/\/work\/kaapspoor$/);
  await expect(page.locator('h1')).toHaveText('KaapSpoor');
});
