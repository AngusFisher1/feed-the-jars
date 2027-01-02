import { backUpSave } from '../ios/app';
import { parseActivity } from './activity';
import type { Activity } from './activity';
import { isThemeId } from '../themes/ids';
import type { ThemeId } from '../themes/ids';
import { BADGE_IDS, savingsToBills } from './badges';
import type { BadgeId, BadgeRecord, CheckIn, EarnedBadges } from './badges';
import { parseMatch } from './couples';
import type { Match } from './couples';
import { DEFAULT_SETUP, POOL_IDS } from './config';
import type { PoolId, Setup } from './config';
import { emptyGame, isGameState, newLane, nextIdAfter } from './game';
import type { GameState } from './game';
import { isCents } from './money';
import { parsePaydays } from './paydays';
import type { Payday } from './paydays';
import { isDay } from './streaks';

export const STORAGE_KEY = 'feed-the-jars:v1';
/** Where the sync base lived before it moved into the save. Read once, then removed. */
export const OLD_SYNC_KEY = 'feed-the-jars:sync:v1';

/**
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
  activity: Activity[];
  paydays: Payday[];
}

/**
 * The household version this device's numbers are based on, so the next sync can tell who
 * changed what. Saved in the same write as the numbers: the two must never disagree, or an
 * old copy would look like someone taking chips back out.
 */
export interface SyncBase {
  userId: string;
  householdId: string;
  revision: number;
  base: Shared;
}

export interface SavedData {
  version: 1;
  setup: Setup;
  game: GameState;
  activePool: PoolId;
  sound: boolean;
  /** The chosen character. Stays on this device; a household doesn't share it. */
  theme: ThemeId;
  /** False until the player has seen (or skipped) the setup screen. */
  setupDone: boolean;
  /** The first-play tour was finished or skipped. Settings can replay it. */
  onboardingSeen: boolean;
  /** A known payday (YYYY-MM-DD); paydays repeat every 14 days. Null until set or first check-in. */
  paydayAnchor: string | null;
  /** One entry per finished payday. Holds a savings-to-bills ratio, not dollar amounts. */
  checkIns: CheckIn[];
  badges: EarnedBadges;
  /** Recent changes, newest first, each one undoable. */
  activity: Activity[];
  /** How each finished payday was split, oldest first. */
  paydays: Payday[];
  /** Null until this device first syncs with a household. */
  sync: SyncBase | null;
  /** A couples game in progress. Stays on this device: it holds both players' secret picks. */
  couples: Match | null;
}

export function defaultSaved(): SavedData {
  return {
    version: 1,
    setup: structuredClone(DEFAULT_SETUP),
    game: emptyGame(),
    activePool: 'household',
    sound: false,
    theme: 'goblin',
    setupDone: false,
    onboardingSeen: false,
    paydayAnchor: null,
    checkIns: [],
    badges: {},
    activity: [],
    paydays: [],
    sync: null,
    couples: null,
  };
}

/**
 * Validate a check-in. Saves from before accounts held Savings and Bills in cents; those are
 * converted to the ratio on load so no dollar amounts linger in storage.
 */
export function parseCheckIn(x: unknown): CheckIn | null {
  if (!x || typeof x !== 'object') return null;
  const c = x as Partial<CheckIn> & { savings?: unknown; bills?: unknown };
  if (!Number.isInteger(c.period) || !isDay(c.day) || !POOL_IDS.includes(c.pool as PoolId)) {
    return null;
  }
  const base = { period: c.period as number, day: c.day, pool: c.pool as PoolId };
  if (c.savingsToBills === null) return { ...base, savingsToBills: null };
  if (typeof c.savingsToBills === 'number' && Number.isFinite(c.savingsToBills)) {
    return c.savingsToBills >= 0 ? { ...base, savingsToBills: c.savingsToBills } : null;
  }
  if (isCents(c.savings) && isCents(c.bills)) {
    return { ...base, savingsToBills: savingsToBills(c.savings, c.bills) };
  }
  return null;
}

export function parseCheckIns(x: unknown): CheckIn[] {
  return Array.isArray(x) ? x.map(parseCheckIn).filter((c): c is CheckIn => c !== null) : [];
}

export function isBadgeRecord(x: unknown): x is BadgeRecord {
  if (!x || typeof x !== 'object') return false;
  const r = x as Partial<BadgeRecord>;
  return isDay(r.firstDay) && Number.isInteger(r.paydays) && Number.isInteger(r.lastPeriod);
}

export function parseBadges(x: unknown): EarnedBadges {
  if (!x || typeof x !== 'object') return {};
  const out: EarnedBadges = {};
  for (const [k, v] of Object.entries(x)) {
    if (BADGE_IDS.includes(k as BadgeId) && isBadgeRecord(v)) out[k as BadgeId] = v;
  }
  return out;
}

export function isSetup(x: unknown): x is Setup {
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
    activity: parseActivity(s.activity, isSetup),
    paydays: parsePaydays(s.paydays),
  };
}

export function parseSyncBase(x: unknown): SyncBase | null {
  if (!x || typeof x !== 'object') return null;
  const s = x as Partial<SyncBase>;
  const base = parseShared(s.base);
  if (!base || typeof s.userId !== 'string' || typeof s.householdId !== 'string') return null;
  if (!Number.isSafeInteger(s.revision)) return null;
  return {
    userId: s.userId,
    householdId: s.householdId,
    revision: s.revision as number,
    base,
  };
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
      theme: isThemeId(d.theme) ? d.theme : fallback.theme,
      setupDone: d.setupDone === true,
      onboardingSeen: d.onboardingSeen === true,
      paydayAnchor: isDay(d.paydayAnchor) ? d.paydayAnchor : null,
      checkIns: parseCheckIns(d.checkIns),
      badges: parseBadges(d.badges),
      activity: parseActivity(d.activity, isSetup),
      paydays: parsePaydays(d.paydays),
      sync: parseSyncBase(d.sync),
      couples: parseMatch(d.couples),
    };
  } catch {
    return fallback;
  }
}

function readOldSync(storage: Pick<Storage, 'getItem'> | undefined): SyncBase | null {
  try {
    return parseSyncBase(JSON.parse(storage?.getItem(OLD_SYNC_KEY) ?? 'null'));
  } catch {
    return null; // Unreadable: sync starts over, and the save itself is untouched.
  }
}

export function loadSaved(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): SavedData {
  try {
    const d = parseSaved(storage?.getItem(STORAGE_KEY) ?? null);
    d.sync ??= readOldSync(storage);
    // A fresh lane each time the game opens, so two tabs never hand out the same chip id.
    return { ...d, game: { ...d.game, nextId: nextIdAfter(d.game.pools, newLane()) } };
  } catch {
    return defaultSaved();
  }
}

/** The character in the save right now, which another open tab may have changed. */
export function savedTheme(
  storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage,
): ThemeId | null {
  try {
    const d = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null') as Partial<SavedData> | null;
    return d?.version === 1 && isThemeId(d.theme) ? d.theme : null;
  } catch {
    return null;
  }
}

export function save(
  data: SavedData,
  storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage,
): void {
  try {
    const json = JSON.stringify(data);
    storage?.setItem(STORAGE_KEY, json);
    backUpSave(STORAGE_KEY, json);
  } catch {
    // Private mode or quota exceeded: the game still works, it just won't persist.
  }
}
