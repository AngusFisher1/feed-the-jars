import { JARS } from './config';
import type { JarId } from './config';
import type { Cents } from './money';

/* ---------- Jar fill stages (kit row 02) ---------- */

export type JarStage = 'empty' | 'started' | 'q1' | 'q2' | 'q3' | 'full' | 'overflow';

/** Overflow is cosmetic: past 125% of the soft target, chips tip over the rim. */
export const OVERFLOW_AT = 1.25;

export function jarTarget(jar: JarId, total: Cents): Cents {
  const pct = JARS.find((j) => j.id === jar)?.target ?? 0;
  return Math.round((total * pct) / 100);
}

/** Fill stage at each quarter of a jar's soft target. Integer math; no penalty states. */
export function jarStage(amount: Cents, target: Cents): JarStage {
  if (amount <= 0) return 'empty';
  if (target <= 0) return 'full';
  if (amount * 4 > target * 4 * OVERFLOW_AT) return 'overflow';
  if (amount >= target) return 'full';
  if (amount * 4 >= target * 3) return 'q3';
  if (amount * 2 >= target) return 'q2';
  if (amount * 4 >= target) return 'q1';
  return 'started';
}

export const SPILL_MAX = 5;

/**
 * Which chips lie around an overflowing jar instead of in it. They come out of the real pile, so
 * the table never shows a chip nobody played. At least half stay in, along with the newest, which
 * is still landing.
 */
export function spillChips<T>(stage: JarStage, chips: T[]): { inside: T[]; spilled: T[] } {
  const n = stage === 'overflow' ? Math.min(SPILL_MAX, Math.floor(chips.length / 2)) : 0;
  if (n === 0) return { inside: chips, spilled: [] };
  const end = chips.length - 1;
  return {
    inside: [...chips.slice(0, end - n), ...chips.slice(end)],
    spilled: chips.slice(end - n, end),
  };
}

/** True when a drop moved a jar from below its target to at or above it. */
export function crossedTarget(before: Cents, after: Cents, target: Cents): boolean {
  return target > 0 && before < target && after >= target;
}

/* ---------- Unemployed dollars meter (kit row 03) ---------- */

export type MeterStage = 'headStart' | 'steady' | 'warm' | 'close' | 'last' | 'done' | 'over';

export interface MeterState {
  stage: MeterStage;
  /** Width of the bar, 0 to 100. Starts at the 10% head start. */
  fillPct: number;
  tag: string | null;
}

/** The bar never starts empty: it begins at 10% and the remaining 90% tracks real progress. */
export const HEAD_START_PCT = 10;
/** Below the smallest fixed chip, only the Rest chip can finish. */
export const SMALLEST_CHIP: Cents = 2_500;

export function meterState(allocated: Cents, total: Cents): MeterState {
  const remaining = total - allocated;
  if (total > 0 && remaining < 0) return { stage: 'over', fillPct: 100, tag: 'Over' };
  if (total > 0 && remaining === 0) return { stage: 'done', fillPct: 100, tag: 'Done' };
  const actual = total > 0 ? Math.max(0, allocated) / total : 0;
  const fillPct = HEAD_START_PCT + (100 - HEAD_START_PCT) * actual;
  if (allocated <= 0) return { stage: 'headStart', fillPct, tag: null };
  if (remaining < SMALLEST_CHIP || fillPct >= 99.9)
    return { stage: 'last', fillPct, tag: 'Grab Rest' };
  if (fillPct >= 90) return { stage: 'close', fillPct, tag: 'Almost there' };
  if (fillPct >= 70) return { stage: 'warm', fillPct, tag: null };
  return { stage: 'steady', fillPct, tag: null };
}

/* ---------- Idle timing: nudge and sleep ---------- */

export const NUDGE_IDLE_MS = 20_000;
export const NUDGE_COOLDOWN_MS = 60_000;
export const SLEEP_IDLE_MS = 45_000;

export interface NudgeInput {
  now: number;
  lastInput: number;
  lastNudge: number | null;
  remaining: Cents;
  dragging: boolean;
}

/** The still-unemployed nudge: 20s idle with loose dollars, never mid-drag, at most once a minute. */
export function shouldNudge({ now, lastInput, lastNudge, remaining, dragging }: NudgeInput) {
  if (dragging || remaining <= 0) return false;
  if (now - lastInput < NUDGE_IDLE_MS) return false;
  if (lastNudge !== null && now - lastNudge < NUDGE_COOLDOWN_MS) return false;
  // One nudge per idle stretch: a nudge after the last input means this stretch already had one.
  if (lastNudge !== null && lastNudge >= lastInput) return false;
  return true;
}
