import { JAR_IDS, POOL_IDS } from './config';
import type { JarId, PoolId } from './config';
import { percentTenths } from './game';
import { isCents } from './money';
import type { Cents } from './money';
import { isDay, parseDay, periodOf } from './streaks';

/** How a finished payday was split. One per pool per pay period; finishing again replaces it. */
export interface Payday {
  day: string;
  /** When it was finished (ms), so the latest version wins between two devices. */
  at: number;
  pool: PoolId;
  total: Cents;
  jars: Record<JarId, Cents>;
}

/** Two years of paydays for all four pools. */
export const MAX_PAYDAYS = 208;

/** Combine lists, keeping the latest finish for each pool and pay period. Oldest first. */
export function mergePaydays(
  a: readonly Payday[],
  b: readonly Payday[],
  anchor: string | null,
): Payday[] {
  const best = new Map<string, Payday>();
  for (const p of [...a, ...b]) {
    const period = anchor ? periodOf(parseDay(p.day), anchor) : p.day;
    const key = `${p.pool}:${period}`;
    const seen = best.get(key);
    if (!seen || p.at > seen.at) best.set(key, p);
  }
  return [...best.values()]
    .sort((x, y) => x.at - y.at || (x.pool < y.pool ? -1 : 1))
    .slice(-MAX_PAYDAYS);
}

export interface PaydayRow extends Payday {
  savingsTenths: number;
  /** Change in savings share since the payday before, in tenths of a point. Null for the first. */
  change: number | null;
}

/** One pool's paydays, newest first, each compared with the one before it. */
export function paydayRows(paydays: readonly Payday[], pool: PoolId): PaydayRow[] {
  const mine = paydays.filter((p) => p.pool === pool);
  const rows = mine.map((p) => ({ ...p, savingsTenths: percentTenths(p.jars.savings, p.total) }));
  return rows
    .map((r, i) => ({
      ...r,
      change: i === 0 ? null : r.savingsTenths - rows[i - 1]!.savingsTenths,
    }))
    .reverse();
}

export function parsePaydays(x: unknown): Payday[] {
  if (!Array.isArray(x)) return [];
  return x.filter((e: unknown): e is Payday => {
    if (!e || typeof e !== 'object') return false;
    const p = e as Partial<Payday>;
    return (
      isDay(p.day) &&
      Number.isFinite(p.at) &&
      POOL_IDS.includes(p.pool as PoolId) &&
      isCents(p.total) &&
      !!p.jars &&
      JAR_IDS.every((j) => isCents((p.jars as Record<string, unknown>)[j]))
    );
  });
}
