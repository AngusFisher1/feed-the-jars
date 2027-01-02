import { describe, expect, it } from 'vitest';
import {
  paydayOf,
  paydayReminderIcs,
  periodOf,
  streakState,
  toDay,
  upcomingPaydays,
} from './streaks';

const ANCHOR = '2026-10-09'; // a Friday payday

describe('pay periods', () => {
  it('counts two-week periods from the anchor payday', () => {
    expect(periodOf(new Date(2026, 9, 9), ANCHOR)).toBe(0);
    expect(periodOf(new Date(2026, 9, 22), ANCHOR)).toBe(0);
    expect(periodOf(new Date(2026, 9, 23), ANCHOR)).toBe(1);
    expect(periodOf(new Date(2026, 9, 8), ANCHOR)).toBe(-1);
    // Across the November DST change.
    expect(periodOf(new Date(2026, 10, 6), ANCHOR)).toBe(2);
  });

  it('finds the payday that opens a period', () => {
    expect(toDay(paydayOf(6, ANCHOR))).toBe('2027-01-01');
  });
});

describe('streakState', () => {
  it('starts new', () => {
    expect(streakState([], 3)).toMatchObject({ status: 'new', count: 0, stack: [] });
  });

  it('counts paydays in a row', () => {
    const s = streakState([0, 1, 2, 3, 4, 5], 5);
    expect(s).toMatchObject({ status: 'active', count: 6, run: 6, checkedInThisPeriod: true });
    expect(s.nextPeriod).toBe(6);
  });

  it('the current payday is still open, so not checking in yet is not a miss', () => {
    expect(streakState([0, 1, 2, 3, 4, 5], 6)).toMatchObject({ status: 'active', run: 6 });
  });

  it('a miss pauses and greys one chip, but the count never resets', () => {
    const s = streakState([0, 1, 2, 3, 4, 5], 7);
    expect(s.status).toBe('paused');
    expect(s.count).toBe(6);
    expect(s.stack).toEqual(['in', 'in', 'in', 'in', 'in', 'in', 'miss']);
  });

  it('a long break is still only one grey chip', () => {
    const s = streakState([0, 1, 9], 9);
    expect(s.stack).toEqual(['in', 'in', 'miss', 'in']);
    expect(s).toMatchObject({ status: 'active', count: 3, run: 1, longestRun: 2 });
  });

  it('ignores duplicates and future periods', () => {
    expect(streakState([2, 2, 3, 8], 3)).toMatchObject({ count: 2, run: 2 });
  });
});

describe('upcomingPaydays', () => {
  it('counts every two weeks from the known payday, at 9 in the morning', () => {
    const days = upcomingPaydays('2026-12-18', new Date(2026, 11, 26, 12), 3);
    expect(days.map(toDay)).toEqual(['2027-01-01', '2027-01-15', '2027-01-29']);
    expect(days.every((d) => d.getHours() === 9)).toBe(true);
  });
  it('includes today until 9, and not after', () => {
    expect(toDay(upcomingPaydays('2026-12-18', new Date(2026, 11, 18, 8))[0]!)).toBe('2026-12-18');
    expect(toDay(upcomingPaydays('2026-12-18', new Date(2026, 11, 18, 9))[0]!)).toBe('2027-01-01');
  });
  it('stays at 9 when the clocks change, and works from a payday still to come', () => {
    const days = upcomingPaydays('2027-06-04', new Date(2027, 0, 1));
    expect(days).toHaveLength(26);
    expect(days.every((d) => d.getHours() === 9 && d > new Date(2027, 0, 1))).toBe(true);
  });
});

describe('paydayReminderIcs', () => {
  it('is one biweekly all-day event with one alert and no amounts', () => {
    const ics = paydayReminderIcs(new Date(2027, 0, 1), 'https://example.test/', new Date(0));
    expect(ics).toContain('DTSTART;VALUE=DATE:20270101');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;INTERVAL=2');
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(1);
    expect(ics).not.toMatch(/\$\d/);
  });
});
