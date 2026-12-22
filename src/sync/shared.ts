import { mergeActivity } from '../logic/activity';
import { ID_STEP, mergeGame, nextIdAfter } from '../logic/game';
import { mergePaydays } from '../logic/paydays';
import type { SavedData, Shared } from '../logic/storage';
import { mergeProgress, sameProgress } from './progress';
import type { Progress } from './progress';

export function sharedOf(d: SavedData): Shared {
  return {
    version: 1,
    setup: d.setup,
    // nextId belongs to this device. Share one worked out from the chips alone, so two devices
    // holding the same chips hold the same data.
    game: { pools: d.game.pools, nextId: nextIdAfter(d.game.pools, 0) },
    paydayAnchor: d.paydayAnchor,
    checkIns: d.checkIns,
    badges: d.badges,
    activity: d.activity,
    paydays: d.paydays,
  };
}

/** Take the household's numbers. Someone already set the household up, so skip that screen. */
export function applyShared(d: SavedData, s: Shared): SavedData {
  return {
    ...d,
    setup: s.setup,
    game: {
      pools: s.game.pools,
      nextId: nextIdAfter(s.game.pools, d.game.nextId % ID_STEP),
    },
    paydayAnchor: s.paydayAnchor,
    checkIns: s.checkIns,
    badges: s.badges,
    activity: s.activity,
    paydays: s.paydays,
    setupDone: true,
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
    canon(a.game.pools) === canon(b.game.pools) &&
    canon(a.activity) === canon(b.activity) &&
    canon(a.paydays) === canon(b.paydays) &&
    sameProgress(progressPart(a), progressPart(b))
  );
}

/**
 * Combine this device's numbers with the household's. `base` is the last version both agreed
 * on (null when this device has never synced with this household).
 *
 * - Never synced: the household's budget wins, so joining (or a new phone) never overwrites
 *   it with sample numbers. Badges and check-ins from both are kept.
 * - Otherwise, jars merge chip by chip, so moves by two people at once are all kept.
 * - Pay amounts and names take this device's version if it changed them since `base`, else the
 *   household's. Sync runs moments after an edit, so in practice the most recent edit wins.
 * - Badges and check-ins always merge; nobody loses one.
 */
export function mergeShared(local: Shared, remote: Shared, base: Shared | null): Shared {
  const changed = <T>(pick: (s: Shared) => T) => !!base && canon(pick(local)) !== canon(pick(base));
  const setup = changed((s) => s.setup) ? local.setup : remote.setup;
  const game = base ? mergeGame(local.game, remote.game, base.game) : remote.game;
  const anchorFrom = changed((s) => s.paydayAnchor) ? 'local' : 'remote';
  const p = mergeProgress(progressPart(local), progressPart(remote), anchorFrom);
  return {
    version: 1,
    setup,
    game,
    paydayAnchor: p.paydayAnchor,
    checkIns: p.checkIns,
    badges: p.badges,
    // Like the budget, a device joining for the first time takes the household's.
    activity: base ? mergeActivity(local.activity, remote.activity) : remote.activity,
    paydays: base ? mergePaydays(local.paydays, remote.paydays, p.paydayAnchor) : remote.paydays,
  };
}
