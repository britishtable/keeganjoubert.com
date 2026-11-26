import { describe, expect, test } from 'vitest';
import { attendanceMessage, completeRecurring, heatLevel, importTimetable, markAttendance, startState } from './trove';

describe('importTimetable', () => {
  const classes = importTimetable();
  test('fills a Monday-to-Sunday week', () => {
    expect(classes.length).toBeGreaterThanOrEqual(8);
    for (const c of classes) { expect(c.day).toBeGreaterThanOrEqual(0); expect(c.day).toBeLessThanOrEqual(6); }
  });
  test('alternating classes carry their Week A / Week B badge', () => {
    const weeks = new Set(classes.filter(c => c.week).map(c => c.week));
    expect(weeks).toEqual(new Set(['A', 'B']));
  });
  test('every class has a code, a start hour and a colour', () => {
    for (const c of classes) { expect(c.code).toMatch(/^[A-Z]{3}\d{4}[A-Z]$/); expect(c.start).toBeGreaterThanOrEqual(8); expect(c.color).toMatch(/^#[0-9a-f]{6}$/i); }
  });
});

describe('attendance', () => {
  test('missing a class counts towards the course limit', () => {
    const s = markAttendance(startState(), 'networks', 'missed');
    expect(s.courses.networks.missed).toBe(3);
    expect(s.sessions.networks).toBe('missed');
  });
  test('attended and cancelled do not count as absences', () => {
    expect(markAttendance(startState(), 'networks', 'attended').courses.networks.missed).toBe(2);
    expect(markAttendance(startState(), 'networks', 'cancelled').courses.networks.missed).toBe(2);
  });
  test('the app warns when one absence is left, in its own words', () => {
    expect(attendanceMessage(1, 4)).toBe('Only 1 absence left! Be careful not to miss any more classes.');
    expect(attendanceMessage(2, 4)).toBe('You have 2 absences remaining out of 4 allowed.');
    expect(attendanceMessage(0, 4)).toBe('You have 0 absences remaining out of 4 allowed.');
  });
  test('changing your answer replaces it rather than counting twice', () => {
    let s = markAttendance(startState(), 'networks', 'missed');
    s = markAttendance(s, 'networks', 'missed');
    expect(s.courses.networks.missed).toBe(3);
    s = markAttendance(s, 'networks', 'attended');
    expect(s.courses.networks.missed).toBe(2);
  });
});

describe('completeRecurring', () => {
  test('ticking a weekly task moves it on a week and keeps a record', () => {
    const t = completeRecurring({ title: 'Weekly revision: Networks', due: '2026-09-28', every: 7, done: [] });
    expect(t.due).toBe('2026-10-05');
    expect(t.done).toEqual(['2026-09-28']);
  });
});

describe('heatLevel', () => {
  test('busier days are darker, in five steps', () => {
    expect([0, 1, 2, 3, 4, 9].map(heatLevel)).toEqual([0, 1, 2, 3, 4, 4]);
  });
});
