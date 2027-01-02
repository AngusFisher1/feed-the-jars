/**
 * Paycheck streaks (kit row 09). Counts biweekly paydays, not days. A missed payday
 * pauses the streak and adds one grey chip; the count never resets to zero.
 */

const DAY_MS = 86_400_000;
export const PERIOD_DAYS = 14;

/** Whole days since 1970 for a local calendar date, so DST never shifts a payday. */
function dayNumber(d: Date): number {
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
}

/** Parse YYYY-MM-DD as a local date. */
export function parseDay(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1);
}

export function toDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function isDay(x: unknown): x is string {
  return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !isNaN(parseDay(x).getTime());
}

/** Which two-week pay period a date falls in, counted from a known payday (period 0). */
export function periodOf(date: Date, anchorDay: string): number {
  return Math.floor((dayNumber(date) - dayNumber(parseDay(anchorDay))) / PERIOD_DAYS);
}

/** The payday that opens a period. */
export function paydayOf(period: number, anchorDay: string): Date {
  const a = parseDay(anchorDay);
  return new Date(a.getFullYear(), a.getMonth(), a.getDate() + period * PERIOD_DAYS);
}

/**
 * The next paydays that are still to come, each at `hour` in the morning. A year of them by
 * default: iOS can't repeat a notification every two weeks, so the app schedules them one by one.
 */
export function upcomingPaydays(anchorDay: string, now: Date, count = 26, hour = 9): Date[] {
  const out: Date[] = [];
  for (let p = periodOf(now, anchorDay); out.length < count; p++) {
    const at = paydayOf(p, anchorDay);
    at.setHours(hour);
    if (at > now) out.push(at);
  }
  return out;
}

export type StackChip = 'in' | 'miss';
export type StreakStatus = 'new' | 'active' | 'paused';

export interface StreakState {
  status: StreakStatus;
  /** Total paydays checked in. Never goes down. */
  count: number;
  /** Consecutive paydays ending at the latest check-in. */
  run: number;
  longestRun: number;
  /** Oldest first. Each gap of missed paydays is one grey chip. */
  stack: StackChip[];
  checkedInThisPeriod: boolean;
  /** Period of the next payday still to check in. */
  nextPeriod: number;
}

export function streakState(checkInPeriods: readonly number[], current: number): StreakState {
  const periods = [...new Set(checkInPeriods)].filter((p) => p <= current).sort((a, b) => a - b);
  const checkedInThisPeriod = periods.at(-1) === current;
  const nextPeriod = checkedInThisPeriod ? current + 1 : current;
  if (periods.length === 0) {
    return {
      status: 'new',
      count: 0,
      run: 0,
      longestRun: 0,
      stack: [],
      checkedInThisPeriod,
      nextPeriod,
    };
  }
  const stack: StackChip[] = [];
  let run = 0;
  let longestRun = 0;
  for (let i = 0; i < periods.length; i++) {
    const gap = i > 0 && periods[i]! - periods[i - 1]! > 1;
    if (gap) {
      stack.push('miss');
      run = 0;
    }
    stack.push('in');
    run += 1;
    longestRun = Math.max(longestRun, run);
  }
  const last = periods.at(-1)!;
  // The current period stays open until it ends, so only a fully missed period pauses.
  const paused = last < current - 1;
  if (paused) stack.push('miss');
  return {
    status: paused ? 'paused' : 'active',
    count: periods.length,
    run: paused ? 0 : run,
    longestRun,
    stack,
    checkedInThisPeriod,
    nextPeriod,
  };
}

const icsDate = (d: Date) => toDay(d).replace(/-/g, '');

/**
 * The one optional payday reminder: a calendar file with a biweekly all-day event and a
 * single morning alert. No server, no push permission, no amounts.
 */
export function paydayReminderIcs(nextPayday: Date, url: string, now: Date = new Date()): string {
  const end = new Date(nextPayday.getFullYear(), nextPayday.getMonth(), nextPayday.getDate() + 1);
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Feed the Jars//Payday reminder//EN',
    'BEGIN:VEVENT',
    `UID:payday-${icsDate(nextPayday)}@feed-the-jars`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${icsDate(nextPayday)}`,
    `DTEND;VALUE=DATE:${icsDate(end)}`,
    'RRULE:FREQ=WEEKLY;INTERVAL=2',
    'SUMMARY:Payday: feed the jars',
    `DESCRIPTION:Give every dollar a job. ${url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Payday: feed the jars',
    'TRIGGER;RELATED=START:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
