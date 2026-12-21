import { BADGE_IDS } from './badges';
import type { BadgeId, BadgeRecord, CheckIn, EarnedBadges } from './badges';
import { DEFAULT_SETUP, POOL_IDS } from './config';
import type { PoolId, Setup } from './config';
import { emptyGame, isGameState } from './game';
import type { GameState } from './game';
import { isCents } from './money';
import { isDay } from './streaks';

export const STORAGE_KEY = 'feed-the-jars:v1';

export interface SavedData {
  version: 1;
  setup: Setup;
  game: GameState;
  activePool: PoolId;
  sound: boolean;
  /** False until the player has seen (or skipped) the setup screen. */
  setupDone: boolean;
  /** The first-play tour was finished or skipped. Settings can replay it. */
  onboardingSeen: boolean;
  /** A known payday (YYYY-MM-DD); paydays repeat every 14 days. Null until set or first check-in. */
  paydayAnchor: string | null;
  /** One entry per finished payday. Stays on this device. */
  checkIns: CheckIn[];
  badges: EarnedBadges;
}

export function defaultSaved(): SavedData {
  return {
    version: 1,
    setup: structuredClone(DEFAULT_SETUP),
    game: emptyGame(),
    activePool: 'household',
    sound: false,
    setupDone: false,
    onboardingSeen: false,
    paydayAnchor: null,
    checkIns: [],
    badges: {},
  };
}

function isCheckIn(x: unknown): x is CheckIn {
  if (!x || typeof x !== 'object') return false;
  const c = x as Partial<CheckIn>;
  return (
    Number.isInteger(c.period) &&
    isDay(c.day) &&
    POOL_IDS.includes(c.pool as PoolId) &&
    isCents(c.savings) &&
    isCents(c.bills)
  );
}

function isBadgeRecord(x: unknown): x is BadgeRecord {
  if (!x || typeof x !== 'object') return false;
  const r = x as Partial<BadgeRecord>;
  return isDay(r.firstDay) && Number.isInteger(r.paydays) && Number.isInteger(r.lastPeriod);
}

function parseBadges(x: unknown): EarnedBadges {
  if (!x || typeof x !== 'object') return {};
  const out: EarnedBadges = {};
  for (const [k, v] of Object.entries(x)) {
    if (BADGE_IDS.includes(k as BadgeId) && isBadgeRecord(v)) out[k as BadgeId] = v;
  }
  return out;
}

function isSetup(x: unknown): x is Setup {
  if (!x || typeof x !== 'object') return false;
  const s = x as Partial<Setup>;
  return (
    typeof s.partnerAName === 'string' &&
    typeof s.partnerBName === 'string' &&
    !!s.amounts &&
    POOL_IDS.every((p) => {
      const v = (s.amounts as Record<string, unknown>)[p];
      return isCents(v) && v >= 0;
    })
  );
}

/** Parse saved JSON defensively; anything malformed falls back to defaults. */
export function parseSaved(raw: string | null): SavedData {
  const fallback = defaultSaved();
  if (!raw) return fallback;
  try {
    const d = JSON.parse(raw) as Partial<SavedData>;
    if (d.version !== 1) return fallback;
    return {
      version: 1,
      setup: isSetup(d.setup) ? d.setup : fallback.setup,
      game: isGameState(d.game) ? d.game : fallback.game,
      activePool: POOL_IDS.includes(d.activePool as PoolId)
        ? (d.activePool as PoolId)
        : 'household',
      sound: d.sound === true,
      setupDone: d.setupDone === true,
      onboardingSeen: d.onboardingSeen === true,
      paydayAnchor: isDay(d.paydayAnchor) ? d.paydayAnchor : null,
      checkIns: Array.isArray(d.checkIns) ? d.checkIns.filter(isCheckIn) : [],
      badges: parseBadges(d.badges),
    };
  } catch {
    return fallback;
  }
}

export function loadSaved(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): SavedData {
  try {
    return parseSaved(storage?.getItem(STORAGE_KEY) ?? null);
  } catch {
    return defaultSaved();
  }
}

export function save(
  data: SavedData,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Private mode or quota exceeded: the game still works, it just won't persist.
  }
}
