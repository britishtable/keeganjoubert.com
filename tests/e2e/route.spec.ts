import { test, expect, type Page } from '@playwright/test';

// Furthest distance (px) from any waypoint dot's centre to the drawn route path.
async function worstMiss(page: Page) {
  return page.evaluate(() => {
    const path = document.querySelector<SVGPathElement>('#route path')!;
    const svg = path.ownerSVGElement!.getBoundingClientRect();
    const total = path.getTotalLength();
    const pts: [number, number][] = [];
    for (let l = 0; l <= total; l += 1) { const p = path.getPointAtLength(l); pts.push([p.x + svg.left, p.y + svg.top]); }
    const centres = [...document.querySelectorAll('[data-trailhead] .pin, [data-waypoint], [data-junction]')].map(el => {
      const r = el.getBoundingClientRect();
      // Waypoint dots sit 5 px in from the left, 12 px down (see Project.astro).
      return el.hasAttribute('data-waypoint') ? [r.left + 5, r.top + 12] : [r.left + r.width / 2, r.top + r.height / 2];
    });
    return Math.max(...centres.map(([x, y]) => Math.min(...pts.map(([px, py]) => Math.hypot(px - x, py - y)))));
  });
}

const drawn = (page: Page) => page.evaluate(() => {
  const path = document.querySelector<SVGPathElement>('#route path')!;
  return path.getTotalLength() - parseFloat(getComputedStyle(path).strokeDashoffset);
});

test('the route passes through every waypoint', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => document.querySelector('#route path')?.getAttribute('d'));
  expect(await worstMiss(page)).toBeLessThan(2);
});

test('it still passes through every waypoint after a resize', async ({ page }) => {
  await page.goto('/');
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.waitForTimeout(400);
  expect(await worstMiss(page)).toBeLessThan(2);
});

test('the tip sits about 60% down the screen as you scroll', async ({ page }) => {
  await page.goto('/');
  await page.locator('#kaapspoor [data-step="approach"]').evaluate(el => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.5));
  await page.waitForTimeout(200);
  const tipY = await page.evaluate(() => {
    const path = document.querySelector<SVGPathElement>('#route path')!;
    const len = path.getTotalLength() - parseFloat(getComputedStyle(path).strokeDashoffset);
    return path.getPointAtLength(len).y + path.ownerSVGElement!.getBoundingClientRect().top;
  });
  const vh = page.viewportSize()!.height;
  expect(tipY).toBeLessThanOrEqual(vh * 0.6 + 2);
  expect(tipY).toBeGreaterThan(vh * 0.6 - 120);
});

test('scrolling never changes how the page scrolls', async ({ page }) => {
  await page.goto('/');
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  const behaviour = await page.evaluate(() => getComputedStyle(document.documentElement).overflowY);
  expect(behaviour).not.toBe('hidden');
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(500);
});

test('it says when it reaches the mountains, and when it leaves', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { (window as any).events = []; addEventListener('route:arrived', () => (window as any).events.push('arrived')); addEventListener('route:left', () => (window as any).events.push('left')); });
  await page.locator('[data-junction]').evaluate(el => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.5));
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as any).events)).toEqual(['arrived', 'left']);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the whole route is drawn from the start', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(() => document.querySelector('#route path')?.getAttribute('d'));
    const total = await page.evaluate(() => document.querySelector<SVGPathElement>('#route path')!.getTotalLength());
    expect(await drawn(page)).toBeCloseTo(total, 0);
  });
});

test('the page shrinks back after a resize (no empty space below the footer)', async ({ page }) => {
  await page.goto('/');
  for (const size of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(400);
    const [height, footerBottom] = await page.evaluate(() => [document.documentElement.scrollHeight, document.querySelector('footer')!.getBoundingClientRect().bottom + scrollY]);
    expect(Math.abs(height - footerBottom), `at ${size.width}×${size.height}`).toBeLessThanOrEqual(2);
  }
});
