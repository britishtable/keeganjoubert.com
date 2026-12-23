import { test, expect, type Page } from '@playwright/test';

const HERO = "Software developer in Cape Town. When the apps I use don't do what I need, I build the one I'd want, and keep the important parts free.";
const JOURNEYS = [
  ['student-trove', 'Student Trove', 'Every student planner I tried was either thin on features or expensive.', 'Two student-first apps, Study Planner and Study Lab, with far more features than the alternatives and a cheap premium tier. Built by a student, for students.', 'Result', '4.8★ on Google Play, nearly 4,000 downloads'],
  ['spoorsny', 'Spoorsny', "Mountain Meanders is great for planning a hike. On the day, the big hiking apps lock a lot behind premium and don't do everything they could.", 'One app for the whole hike: planning, on the trail, and reports from other hikers, with the core free.', 'Status', 'In development, 133 routes live'],
  ['trekboard', 'TrekBoard', 'I wanted one place to plan a trip, record it while travelling, and look back on it afterwards.', 'A map-first travel companion. Pins by day, works offline, no account.', 'Result', 'Live, free to use'],
] as const;
const BANNED = [/routes i found/i, /\bjourney/i, /find my way/i, /where i find/i, /trailhead/i];

async function checkContent(page: Page) {
  await expect(page.locator('.hero h1')).toHaveText('Keegan Joubert');
  await expect(page.locator('.hero p')).toHaveText(HERO);
  const sections = page.locator('section.project');
  await expect(sections).toHaveCount(3);
  for (const [i, [slug, name, problem, approach, label, result]] of JOURNEYS.entries()) {
    const s = sections.nth(i);
    await expect(s).toHaveAttribute('id', slug);
    await expect(s.locator('h2')).toHaveText(name);
    await expect(s.locator('[data-step="problem"] p')).toHaveText(problem);
    await expect(s.locator('[data-step="approach"] p')).toHaveText(approach);
    await expect(s.locator('[data-step="result"] .label')).toHaveText(label);
    await expect(s.locator('[data-step="result"] .result')).toHaveText(result);
    await expect(s.getByRole('link', { name: 'Case study →' })).toHaveAttribute('href', `/work/${slug}`);
  }
  // Hike specifics are deferred (owner, 2026-11-26): terrain, heading and one line only.
  const mountains = page.locator('#mountains');
  await expect(mountains.locator('h2')).toHaveText('Mountains');
  await expect(mountains.locator('p')).toHaveText('Hiking, scrambling and climbing, mostly around Cape Town and further into the Western Cape.');
  await expect(mountains.locator('[data-total], .featured, .branch')).toHaveCount(0);
  expect(await mountains.innerText()).not.toMatch(/route I've done|Porcupine|Apostles|Platteklip/i);
  const text = await page.locator('body').innerText();
  for (const phrase of BANNED) expect(text).not.toMatch(phrase);
}

test('home page says exactly what was agreed', async ({ page }) => {
  await page.goto('/');
  await checkContent(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('everything still reads', async ({ page }) => {
    await page.goto('/');
    await checkContent(page);
  });
});

test('every step on the page is a waypoint for the route line', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-trailhead]')).toHaveCount(1);
  await expect(page.locator('section.project [data-waypoint]')).toHaveCount(9);
  await expect(page.locator('[data-junction]')).toHaveCount(1);
});

test('the mountains page is not published yet, and the nav goes to the home section', async ({ page, request }) => {
  expect((await request.get('/mountains')).status()).toBe(404);
  await page.goto('/');
  await expect(page.locator('header.top').getByRole('link', { name: 'Mountains' })).toHaveAttribute('href', '/#mountains');
});
