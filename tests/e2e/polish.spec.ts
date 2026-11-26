import { test, expect } from '@playwright/test';

test('the hero light sits under the pointer, even after scrolling', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 200));
  await page.mouse.move(700, 300);
  const [mx, my, top, left] = await page.locator('.hero').evaluate(h => {
    const s = getComputedStyle(h), r = h.getBoundingClientRect();
    return [parseFloat(s.getPropertyValue('--mx')), parseFloat(s.getPropertyValue('--my')), r.top, r.left];
  });
  expect(Math.abs(mx - (700 - left))).toBeLessThan(2);
  expect(Math.abs(my - (300 - top))).toBeLessThan(2);
});

test('the hero uses the small-viewport height, so phone browser bars never cover its bottom', async ({ page }) => {
  await page.goto('/');
  const usesSvh = await page.evaluate(() => [...document.styleSheets].some(sheet => {
    try { return [...sheet.cssRules].some(r => r.cssText.includes('.hero') && r.cssText.includes('100svh')); } catch { return false; }
  }));
  expect(usesSvh).toBe(true);
});

test('the trail map marks the current section as the location, and only writes it when the section changes', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.getElementById('kaapspoor')!.scrollIntoView());
  await page.waitForTimeout(200);
  await expect(page.locator('nav.trail a[aria-current="location"]')).toHaveAttribute('aria-label', 'KaapSpoor');
  const writes = await page.evaluate(async () => {
    let n = 0;
    const obs = new MutationObserver(m => { n += m.length; });
    obs.observe(document.querySelector('nav.trail')!, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
    for (let i = 0; i < 10; i++) { window.scrollBy(0, 8); await new Promise(r => requestAnimationFrame(() => r(null))); }
    await new Promise(r => setTimeout(r, 100));
    obs.disconnect();
    return n;
  });
  expect(writes).toBe(0);
});

test('the not-found page is kept out of search results', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('nothing pokes out past the edge of the screen', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(400);
    const out = await page.evaluate(() => {
      const clipped = (el: Element) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return true; return false; };
      return [...document.querySelectorAll('main *, header *, footer *')]
        .filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !clipped(el); })
        .slice(0, 5).map(el => `${el.tagName}.${(el as HTMLElement).className} right=${Math.round(el.getBoundingClientRect().right)}`);
    });
    expect(out).toEqual([]);
  });
});

test.describe('demo controls on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('every control is at least 40 × 40 px', async ({ page }) => {
    await page.goto('/');
    const small: string[] = [];
    for (const id of ['student-trove', 'kaapspoor', 'trekboard']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      small.push(...await page.locator(`#${id} .frame`).evaluate(f => [...f.querySelectorAll('button, select, a, label:has(input), [role="slider"]')]
        .filter(el => (el as HTMLElement).offsetParent !== null)
        .map(el => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 40 || r.height < 40))
        .map(({ el, r }) => `${el.tagName}.${(el as HTMLElement).className || (el as HTMLElement).textContent?.trim().slice(0, 20)} ${Math.round(r.width)}×${Math.round(r.height)}`)));
    }
    expect(small).toEqual([]);
  });
  test('tapping never flashes the browser\'s blue tap highlight', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#trekboard .phone')).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
  });
});

test.describe('without JavaScript, the hint doesn\'t invite a tap', () => {
  test.use({ javaScriptEnabled: false });
  test('hints are hidden', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#trekboard .under .hint')).toBeHidden();
  });
});
