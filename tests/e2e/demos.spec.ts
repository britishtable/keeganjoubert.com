import { test, expect } from '@playwright/test';

// Student Trove: see trove.spec.ts

// Spoorsny: see spoor.spec.ts

// TrekBoard: see trek.spec.ts

// Without JavaScript: covered by frame.spec.ts (each phone shows a still and a description).

test('on a phone, swiping up or down over the Spoorsny chart still scrolls the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#spoorsny .profile')).toHaveCSS('touch-action', 'pan-y');
});
