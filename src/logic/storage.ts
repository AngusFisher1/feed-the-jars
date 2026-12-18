import { DEFAULT_SETUP, POOL_IDS } from './config';
import type { PoolId, Setup } from './config';
import { emptyGame, isGameState } from './game';
import type { GameState } from './game';
import { isCents } from './money';

export const STORAGE_KEY = 'feed-the-jars:v1';

export interface SavedData {
  version: 1;
  setup: Setup;
  game: GameState;
  activePool: PoolId;
  sound: boolean;
  /** False until the player has seen (or skipped) the setup screen. */
  setupDone: boolean;
}

export function defaultSaved(): SavedData {
  return {
    version: 1,
    setup: structuredClone(DEFAULT_SETUP),
    game: emptyGame(),
    activePool: 'household',
    sound: false,
    setupDone: false,
  };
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
