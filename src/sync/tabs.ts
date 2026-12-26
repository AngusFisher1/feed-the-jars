import type { SavedData } from '../logic/storage';
import { applyShared, mergeShared, sharedOf } from './shared';

/**
 * Combine this tab with what another tab on the same device just saved. `base` is the last save
 * this tab wrote or read. The budget merges chip by chip, the same way two people's phones do.
 * Everything else keeps this tab's value if it changed here, and takes the other tab's if not.
 */
export function mergeTabs(mine: SavedData, theirs: SavedData, base: SavedData): SavedData {
  const pick = <K extends keyof SavedData>(key: K): SavedData[K] =>
    JSON.stringify(mine[key]) === JSON.stringify(base[key]) ? theirs[key] : mine[key];
  // Both tabs can sync with the same household. The later version includes the earlier one.
  const newest =
    mine.sync && theirs.sync?.householdId === mine.sync.householdId
      ? theirs.sync.revision > mine.sync.revision
        ? theirs.sync
        : mine.sync
      : pick('sync');
  return {
    ...applyShared(mine, mergeShared(sharedOf(mine), sharedOf(theirs), sharedOf(base))),
    sound: pick('sound'),
    theme: pick('theme'),
    setupDone: pick('setupDone'),
    onboardingSeen: pick('onboardingSeen'),
    couples: pick('couples'),
    wild: pick('wild'),
    sync: newest,
    // Each tab keeps looking at its own pile.
    activePool: mine.activePool,
  };
}

/** JSON with sorted keys and lists. Two tabs may list the same things in a different order. */
function canon(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(canon).sort().join()}]`;
  if (!x || typeof x !== 'object') return JSON.stringify(x) ?? 'null';
  const parts = Object.entries(x).map(([k, v]) => `${JSON.stringify(k)}:${canon(v)}`);
  return `{${parts.sort().join()}}`;
}

/**
 * Whether two saves hold the same things, apart from what belongs to each tab. Order doesn't
 * count, or two tabs could go on correcting each other forever.
 */
export function sameSave(a: SavedData, b: SavedData): boolean {
  const bare = (d: SavedData) => canon({ ...d, activePool: null, game: d.game.pools });
  return bare(a) === bare(b);
}
