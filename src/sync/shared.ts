import type { CheckIn, EarnedBadges } from '../logic/badges';
import type { Setup } from '../logic/config';
import { isGameState } from '../logic/game';
import type { GameState } from '../logic/game';
import { isSetup, parseBadges, parseCheckIns } from '../logic/storage';
import type { SavedData } from '../logic/storage';
import { isDay } from '../logic/streaks';
import { mergeProgress, sameProgress } from './progress';
import type { Progress } from './progress';

/*
 * What a household shares: the whole budget (pay amounts, partner names, every chip in every
 * jar) plus progress. What stays on each device: the tab you're looking at, sound, and whether
 * you've seen the tour.
 */

export interface Shared {
  version: 1;
  setup: Setup;
  game: GameState;
  paydayAnchor: string | null;
  checkIns: CheckIn[];
  badges: EarnedBadges;
}

export function sharedOf(d: SavedData): Shared {
  return {
    version: 1,
    setup: d.setup,
    game: d.game,
    paydayAnchor: d.paydayAnchor,
    checkIns: d.checkIns,
    badges: d.badges,
  };
}

/** Take the household's numbers. Someone already set the household up, so skip that screen. */
export function applyShared(d: SavedData, s: Shared): SavedData {
  return {
    ...d,
    setup: s.setup,
    game: s.game,
    paydayAnchor: s.paydayAnchor,
    checkIns: s.checkIns,
    badges: s.badges,
    setupDone: true,
  };
}

/**
 * Validate a household's data from the server. A brand-new household is `{}` and gives null,
 * as does anything malformed: never trusted, never applied.
 */
export function parseShared(x: unknown): Shared | null {
  if (!x || typeof x !== 'object') return null;
  const s = x as Partial<Shared>;
  if (s.version !== 1 || !isSetup(s.setup) || !isGameState(s.game)) return null;
  return {
    version: 1,
    setup: s.setup,
    game: s.game,
    paydayAnchor: isDay(s.paydayAnchor) ? s.paydayAnchor : null,
    checkIns: parseCheckIns(s.checkIns),
    badges: parseBadges(s.badges),
  };
}

/** JSON with sorted keys, so the same data always compares equal. */
function canon(x: unknown): string {
  return JSON.stringify(x, (_k, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v,
  );
}

const progressPart = (s: Shared): Progress => ({
  version: 1,
  paydayAnchor: s.paydayAnchor,
  onboardingSeen: false,
  checkIns: s.checkIns,
  badges: s.badges,
});

export function sameShared(a: Shared, b: Shared): boolean {
  return (
    canon(a.setup) === canon(b.setup) &&
    canon(a.game) === canon(b.game) &&
    sameProgress(progressPart(a), progressPart(b))
  );
}

/**
 * Combine this device's numbers with the household's. `base` is the last version both agreed
 * on (null when this device has never synced with this household).
 *
 * - Never synced: the household's budget wins, so joining (or a new phone) never overwrites
 *   it with sample numbers. Badges and check-ins from both are kept.
 * - Otherwise, three-way: the pay amounts and the jars each take this device's version if it
 *   changed since `base`, else the household's. Sync runs moments after an edit, so in
 *   practice the most recent edit wins.
 * - Badges and check-ins always merge; nobody loses one.
 */
export function mergeShared(local: Shared, remote: Shared, base: Shared | null): Shared {
  const changed = <T>(pick: (s: Shared) => T) => !!base && canon(pick(local)) !== canon(pick(base));
  const setup = changed((s) => s.setup) ? local.setup : remote.setup;
  const game = changed((s) => s.game) ? local.game : remote.game;
  const anchorFrom = changed((s) => s.paydayAnchor) ? 'local' : 'remote';
  const p = mergeProgress(progressPart(local), progressPart(remote), anchorFrom);
  return {
    version: 1,
    setup,
    game,
    paydayAnchor: p.paydayAnchor,
    checkIns: p.checkIns,
    badges: p.badges,
  };
}

/* What this device last agreed with its household, so the next sync can tell who changed what. */

export const SYNC_KEY = 'feed-the-jars:sync:v1';

export interface SyncBase {
  userId: string;
  householdId: string;
  revision: number;
  base: Shared;
}

export function loadSyncBase(
  userId: string,
  householdId: string,
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): SyncBase | null {
  try {
    const raw = storage?.getItem(SYNC_KEY);
    if (!raw) return null;
    const x = JSON.parse(raw) as Partial<SyncBase>;
    const base = parseShared(x.base);
    if (x.userId !== userId || x.householdId !== householdId || !base) return null;
    if (!Number.isSafeInteger(x.revision)) return null;
    return { userId, householdId, revision: x.revision as number, base };
  } catch {
    return null;
  }
}

export function saveSyncBase(
  b: SyncBase | null,
  storage: Pick<Storage, 'setItem' | 'removeItem'> | undefined = globalThis.localStorage,
): void {
  try {
    if (b) storage?.setItem(SYNC_KEY, JSON.stringify(b));
    else storage?.removeItem(SYNC_KEY);
  } catch {
    // Without it the next sync treats this device as new: the household's budget wins.
  }
}
