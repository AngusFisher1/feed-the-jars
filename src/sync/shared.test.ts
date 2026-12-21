import { describe, expect, it } from 'vitest';
import { addChip, emptyGame } from '../logic/game';
import { defaultSaved } from '../logic/storage';
import type { SavedData } from '../logic/storage';
import {
  SYNC_KEY,
  applyShared,
  loadSyncBase,
  mergeShared,
  parseShared,
  saveSyncBase,
  sameShared,
  sharedOf,
} from './shared';
import type { Shared } from './shared';

const saved = (over: Partial<SavedData> = {}): SavedData => ({
  ...defaultSaved(),
  setupDone: true,
  ...over,
});

const withAmount = (s: Shared, cents: number): Shared => ({
  ...s,
  setup: { ...s.setup, amounts: { ...s.setup.amounts, household: cents } },
});

const withChip = (s: Shared): Shared => ({
  ...s,
  game: addChip(s.game, s.setup, 'household', 'housing', '100'),
});

function memoryStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe('what a household shares', () => {
  it('shares the budget and progress, but not the tab, sound or tour', () => {
    const s = sharedOf(saved({ activePool: 'bonus', sound: true, onboardingSeen: true }));
    expect(Object.keys(s).sort()).toEqual(
      ['badges', 'checkIns', 'game', 'paydayAnchor', 'setup', 'version'].sort(),
    );
  });

  it('applies the household without touching device settings, and skips setup', () => {
    const d = saved({ setupDone: false, activePool: 'partnerB', sound: true });
    const remote = withChip(withAmount(sharedOf(saved()), 123_400));
    const next = applyShared(d, remote);
    expect(next.setup.amounts.household).toBe(123_400);
    expect(next.game.pools.household).toHaveLength(1);
    expect(next.setupDone).toBe(true);
    expect(next.activePool).toBe('partnerB');
    expect(next.sound).toBe(true);
  });

  it('treats a brand-new household and malformed data as empty', () => {
    expect(parseShared({})).toBeNull();
    expect(parseShared(null)).toBeNull();
    expect(parseShared({ version: 1, setup: { amounts: {} }, game: emptyGame() })).toBeNull();
    const good = sharedOf(saved());
    expect(parseShared(JSON.parse(JSON.stringify(good)))).toEqual(good);
  });

  it('compares regardless of key order', () => {
    const a = sharedOf(saved());
    const { amounts, ...names } = a.setup;
    const b = JSON.parse(JSON.stringify({ ...a, setup: { amounts, ...names } }));
    expect(sameShared(a, b as Shared)).toBe(true);
    expect(sameShared(a, withAmount(a, 1))).toBe(false);
  });
});

describe('merging with the household', () => {
  const base = sharedOf(saved());

  it("takes the household's budget on a device that has never synced", () => {
    const local = withChip(withAmount(base, 111_100));
    const remote = withAmount(base, 222_200);
    const m = mergeShared(local, remote, null);
    expect(m.setup.amounts.household).toBe(222_200);
    expect(m.game.pools.household).toHaveLength(0);
  });

  it('keeps badges and check-ins from a joining device', () => {
    const local: Shared = {
      ...base,
      badges: { firstJob: { firstDay: '2026-10-09', paydays: 1, lastPeriod: 0 } },
      checkIns: [{ period: 0, day: '2026-10-09', pool: 'household', savingsToBills: 1 }],
      paydayAnchor: '2026-10-09',
    };
    const m = mergeShared(local, base, null);
    expect(Object.keys(m.badges)).toEqual(['firstJob']);
    expect(m.checkIns).toHaveLength(1);
  });

  it("takes this device's edit when only this device changed", () => {
    const local = withChip(base);
    expect(sameShared(mergeShared(local, base, base), local)).toBe(true);
  });

  it("takes the other person's edit when only they changed", () => {
    const remote = withAmount(withChip(base), 333_300);
    expect(sameShared(mergeShared(base, remote, base), remote)).toBe(true);
  });

  it('keeps both when one person changed the amounts and the other the jars', () => {
    const local = withAmount(base, 444_400);
    const remote = withChip(base);
    const m = mergeShared(local, remote, base);
    expect(m.setup.amounts.household).toBe(444_400);
    expect(m.game.pools.household).toHaveLength(1);
  });

  it('lets the device syncing now win when both changed the same thing', () => {
    const local = withAmount(base, 555_500);
    const remote = withAmount(base, 666_600);
    expect(mergeShared(local, remote, base).setup.amounts.household).toBe(555_500);
  });
});

describe('the last agreed version', () => {
  it('round-trips for the same person and household only', () => {
    const storage = memoryStorage();
    const base = sharedOf(saved());
    saveSyncBase({ userId: 'u1', householdId: 'h1', revision: 4, base }, storage);
    expect(loadSyncBase('u1', 'h1', storage)?.revision).toBe(4);
    expect(loadSyncBase('u2', 'h1', storage)).toBeNull();
    expect(loadSyncBase('u1', 'h2', storage)).toBeNull();
    saveSyncBase(null, storage);
    expect(storage.getItem(SYNC_KEY)).toBeNull();
  });

  it('ignores a corrupted record', () => {
    const storage = memoryStorage();
    storage.setItem(SYNC_KEY, '{not json');
    expect(loadSyncBase('u1', 'h1', storage)).toBeNull();
  });
});
