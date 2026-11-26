import { test, expect, type Page } from '@playwright/test';

const app = (page: Page) => page.locator('#student-trove .phone .st');
const nav = (page: Page, name: string) => app(page).getByRole('tab', { name });

test.beforeEach(async ({ page }) => { await page.goto('/'); await page.locator('#student-trove').scrollIntoViewIfNeeded(); });

test('the app\'s own bottom navigation switches screens, by tap or arrow keys', async ({ page }) => {
  await expect(app(page).getByRole('tab')).toHaveText(['Home', 'Timetable', 'Calendar', 'Courses']);
  await nav(page, 'Calendar').click();
  await expect(app(page).locator('.appbar h3')).toHaveText('Calendar');
  await nav(page, 'Calendar').press('ArrowRight');
  await expect(nav(page, 'Courses')).toHaveAttribute('aria-selected', 'true');
  await expect(app(page).locator('.appbar h3')).toHaveText('Courses');
});

test('timetable: scan a printed timetable and the week fills in, Monday to Sunday', async ({ page }) => {
  await nav(page, 'Timetable').click();
  await expect(app(page).locator('.grid .cls')).toHaveCount(0);
  await expect(app(page).locator('.grid .day-head')).toHaveText(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']);
  await app(page).getByRole('button', { name: 'Scan a timetable' }).click();
  const sheet = app(page).getByRole('dialog', { name: 'Smart Import' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: /Import 11 classes/ }).click();
  await expect(sheet).toBeHidden();
  await expect(app(page).locator('.grid .cls')).toHaveCount(11);
  await expect(app(page).locator('.grid .cls .wk')).toHaveText(['A', 'A', 'A', 'B', 'B']);
});

test('calendar: tick the weekly task and it moves on a week', async ({ page }) => {
  await nav(page, 'Calendar').click();
  await expect(app(page).locator('.month [data-heat="4"]').first()).toBeVisible();
  const due = app(page).locator('[data-due]');
  await expect(due).toHaveAttribute('data-due', '2026-09-28');
  await app(page).getByRole('checkbox', { name: /Weekly revision: Networks/ }).click();
  await expect(due).toHaveAttribute('data-due', '2026-10-05');
});

test('home: Mark Attendance asks the app\'s question, and a miss counts down to the limit', async ({ page }) => {
  await nav(page, 'Home').click();
  const opener = app(page).locator('[data-session="networks"]').getByRole('button', { name: 'Mark Attendance' });
  await opener.click();
  const dialog = app(page).getByRole('dialog', { name: 'Mark Attendance' });
  await expect(dialog).toContainText('Did you attend this class?');
  await expect(dialog.getByRole('button')).toHaveText(['Cancelled', 'Missed', 'Attended']);
  await dialog.getByRole('button', { name: 'Missed' }).click();
  await expect(dialog).toBeHidden();
  await expect(app(page).locator('[data-session="networks"] .att-status')).toHaveText('Missed');
  await expect(app(page).locator('.notice')).toHaveText('Only 1 absence left! Be careful not to miss any more classes.');
});

test('the dialog keeps focus inside, closes on Escape and hands focus back', async ({ page }) => {
  await nav(page, 'Home').click();
  const opener = app(page).locator('[data-session="programming"]').getByRole('button', { name: 'Mark Attendance' });
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = app(page).getByRole('dialog', { name: 'Mark Attendance' });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate(d => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('courses show each course\'s absence limit', async ({ page }) => {
  await nav(page, 'Courses').click();
  await expect(app(page).locator('[data-course="networks"]')).toContainText('2 of 4 absences used');
});

test('quick double taps don\'t break anything', async ({ page }) => {
  await nav(page, 'Timetable').click();
  await app(page).getByRole('button', { name: 'Scan a timetable' }).dblclick();
  await app(page).getByRole('dialog', { name: 'Smart Import' }).getByRole('button', { name: /Import/ }).dblclick();
  await expect(app(page).locator('.grid .cls')).toHaveCount(11);
});

test('Smart Import says how many days it really found', async ({ page }) => {
  await nav(page, 'Timetable').click();
  await app(page).getByRole('button', { name: 'Scan a timetable' }).click();
  await expect(app(page).getByRole('dialog', { name: 'Smart Import' })).toContainText('11 classes across 5 days');
});

test('a 1.5-hour class is drawn 1.5 hours tall', async ({ page }) => {
  await nav(page, 'Timetable').click();
  await app(page).getByRole('button', { name: 'Scan a timetable' }).click();
  await app(page).getByRole('button', { name: /Import 11 classes/ }).click();
  const h = async (code: string) => (await app(page).locator('.grid .cls', { hasText: code }).first().boundingBox())!.height;
  expect((await h('FTX2020F')) / (await h('CSC3003S'))).toBeCloseTo(1.5, 1);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('after marking a miss, the warning is scrolled into view', async ({ page }) => {
    await page.goto('/');
    await page.locator('#student-trove').scrollIntoViewIfNeeded();
    await app(page).locator('[data-session="networks"]').getByRole('button', { name: 'Mark Attendance' }).click();
    await app(page).getByRole('dialog', { name: 'Mark Attendance' }).getByRole('button', { name: 'Missed' }).click();
    await page.waitForTimeout(400);
    const [n, b] = await app(page).evaluate(r => [r.querySelector('.notice')!.getBoundingClientRect(), r.querySelector('.body')!.getBoundingClientRect()].map(x => [x.top, x.bottom]));
    expect(n[1]).toBeLessThanOrEqual(b[1] + 1);
    expect(n[0]).toBeGreaterThanOrEqual(b[0] - 1);
  });
});
