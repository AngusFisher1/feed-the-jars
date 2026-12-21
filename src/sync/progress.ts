import { BADGE_IDS } from '../logic/badges';
import type { BadgeRecord, CheckIn, EarnedBadges } from '../logic/badges';
import { parseBadges, parseCheckIns } from '../logic/storage';
import type { SavedData } from '../logic/storage';
import { isDay, parseDay, paydayOf, periodOf } from '../logic/streaks';

/*
 * What an account syncs: progress only. Pay amounts, jar contents and partner names stay on
 * the device, and check-ins carry a savings-to-bills ratio rather than dollars.
 */

export interface Progress {
  version: 1;
  paydayAnchor: string | null;
  onboardingSeen: boolean;
  checkIns: CheckIn[];
  badges: EarnedBadges;
}

export function progressOf(d: SavedData): Progress {
  return {
    version: 1,
    paydayAnchor: d.paydayAnchor,
    onboardingSeen: d.onboardingSeen,
    checkIns: d.checkIns,
    badges: d.badges,
  };
}

export function applyProgress(d: SavedData, p: Progress): SavedData {
  return {
    ...d,
    paydayAnchor: p.paydayAnchor,
    onboardingSeen: p.onboardingSeen,
    checkIns: p.checkIns,
    badges: p.badges,
  };
}

/** Validate a row from the server; anything unrecognised is dropped, never trusted. */
export function parseProgress(x: unknown): Progress | null {
  if (!x || typeof x !== 'object') return null;
  const p = x as Partial<Progress>;
  if (p.version !== 1) return null;
  return {
    version: 1,
    paydayAnchor: isDay(p.paydayAnchor) ? p.paydayAnchor : null,
    onboardingSeen: p.onboardingSeen === true,
    checkIns: parseCheckIns(p.checkIns),
    badges: parseBadges(p.badges),
  };
}

/** A pay period counted from one anchor, re-counted from another. */
function movePeriod(period: number, from: string | null, to: string | null): number {
  if (!from || !to || from === to) return period;
  return periodOf(paydayOf(period, from), to);
}

/**
 * Combine progress from two devices without losing any of it. Pure and order-independent for
 * everything but the payday date: one date has to win so every device counts pay periods the
 * same way. That's the account's (remote) date, unless this device's date was just edited.
 */
export function mergeProgress(
  local: Progress,
  remote: Progress,
  anchorFrom: 'remote' | 'local' = 'remote',
): Progress {
  const anchor =
    anchorFrom === 'local'
      ? (local.paydayAnchor ?? remote.paydayAnchor)
      : (remote.paydayAnchor ?? local.paydayAnchor);

  // Check-ins: re-count each from its date, keep one per pay period (the earliest).
  const byPeriod = new Map<number, CheckIn>();
  const all = [...local.checkIns, ...remote.checkIns].sort((a, b) =>
    a.day === b.day ? a.pool.localeCompare(b.pool) : a.day < b.day ? -1 : 1,
  );
  for (const c of all) {
    const period = anchor ? periodOf(parseDay(c.day), anchor) : c.period;
    if (!byPeriod.has(period)) byPeriod.set(period, { ...c, period });
  }
  const checkIns = [...byPeriod.values()].sort((a, b) => a.period - b.period);

  // Badges: earned anywhere means earned. Earliest date, most paydays, latest award period.
  const badges: EarnedBadges = {};
  for (const id of BADGE_IDS) {
    const l = local.badges[id];
    const r = remote.badges[id];
    const records: BadgeRecord[] = [];
    if (l) records.push({ ...l, lastPeriod: movePeriod(l.lastPeriod, local.paydayAnchor, anchor) });
    if (r)
      records.push({ ...r, lastPeriod: movePeriod(r.lastPeriod, remote.paydayAnchor, anchor) });
    if (records.length === 0) continue;
    badges[id] = {
      firstDay: records.map((x) => x.firstDay).sort()[0]!,
      paydays: Math.max(...records.map((x) => x.paydays)),
      lastPeriod: Math.max(...records.map((x) => x.lastPeriod)),
    };
  }

  return {
    version: 1,
    paydayAnchor: anchor,
    onboardingSeen: local.onboardingSeen || remote.onboardingSeen,
    checkIns,
    badges,
  };
}

/** Stable comparison, so a sync that changes nothing doesn't write. */
export function sameProgress(a: Progress, b: Progress): boolean {
  const norm = (p: Progress) =>
    JSON.stringify({
      ...p,
      badges: Object.fromEntries(
        BADGE_IDS.filter((id) => p.badges[id]).map((id) => [id, p.badges[id]]),
      ),
    });
  return norm(a) === norm(b);
}
