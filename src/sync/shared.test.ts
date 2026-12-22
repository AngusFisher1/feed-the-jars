import { describe, expect, it } from 'vitest';
import type { ChipKind, JarId } from '../logic/config';
import { addChip, emptyGame, nextIdAfter, undoJar } from '../logic/game';
import {
  OLD_SYNC_KEY,
  STORAGE_KEY,
  defaultSaved,
  loadSaved,
  parseSaved,
  parseShared,
} from '../logic/storage';
import type { SavedData, Shared } from '../logic/storage';
import { applyShared, mergeShared, sameShared, sharedOf } from './shared';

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

describe('what a household shares', () => {
  it('shares the budget and progress, but not the tab, sound or tour', () => {
    const s = sharedOf(saved({ activePool: 'bonus', sound: true, onboardingSeen: true }));
    expect(Object.keys(s).sort()).toEqual([
      'activity',
      'badges',
      'checkIns',
      'game',
      'paydayAnchor',
      'paydays',
      'setup',
      'version',
    ]);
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

describe('two people moving chips at once', () => {
  const lane = (s: Shared, n: number): Shared => ({
    ...s,
    game: { ...s.game, nextId: nextIdAfter(s.game.pools, n) },
  });
  const drop = (s: Shared, jar: JarId, kind: ChipKind = '100'): Shared => ({
    ...s,
    game: addChip(s.game, s.setup, 'household', jar, kind),
  });
  const jars = (s: Shared) => s.game.pools.household.map((c) => c.jar);
  const base = drop(lane(sharedOf(saved()), 0), 'housing');

  it('keeps chips both people added, with their mirrored halves', () => {
    const me = drop(lane(base, 1), 'savings');
    const them = drop(drop(lane(base, 2), 'groceries'), 'savings');
    const m = mergeShared(me, them, base);
    expect(jars(m).sort()).toEqual(['groceries', 'housing', 'savings', 'savings']);
    expect(m.game.pools.partnerA).toHaveLength(4);
    expect(m.game.pools.partnerB).toHaveLength(4);
  });

  it('gives both people the same result', () => {
    const me = drop(lane(base, 1), 'savings');
    const them = drop(lane(base, 2), 'fun');
    expect(sameShared(mergeShared(me, them, base), mergeShared(them, me, base))).toBe(true);
  });

  it('keeps an undo on one side and an add on the other', () => {
    const me = { ...base, game: undoJar(base.game, 'household', 'housing') };
    const them = drop(lane(base, 2), 'fun');
    const m = mergeShared(me, them, base);
    expect(jars(m)).toEqual(['fun']);
    expect(m.game.pools.partnerA).toHaveLength(1);
  });

  it('never doubles a chip when a save went through but its reply was lost', () => {
    const me = drop(lane(base, 1), 'savings');
    expect(sameShared(mergeShared(me, me, base), me)).toBe(true);
  });

  it('gives new chips after a merge an unused id', () => {
    const m = mergeShared(drop(lane(base, 1), 'savings'), drop(lane(base, 2), 'fun'), base);
    const ids = drop(m, 'cats').game.pools;
    const all = [...ids.household, ...ids.partnerA, ...ids.partnerB].map((c) => c.id);
    expect(new Set(all).size).toBe(all.length);
  });

  it('merges households saved before ids had lanes', () => {
    const old = { ...base, game: { ...base.game, nextId: 4 } };
    old.game.pools = structuredClone(old.game.pools);
    old.game.pools.household[0]!.id = 1;
    old.game.pools.partnerA[0]!.id = 2;
    old.game.pools.partnerB[0]!.id = 3;
    for (const p of ['partnerA', 'partnerB'] as const) old.game.pools[p][0]!.parentId = 1;
    const m = mergeShared(drop(lane(old, 1), 'savings'), drop(lane(old, 2), 'fun'), old);
    expect(jars(m)).toEqual(expect.arrayContaining(['housing', 'savings', 'fun']));
    expect(m.game.pools.partnerA).toHaveLength(3);
  });
});

describe('the version this device is based on', () => {
  const base = parseShared(sharedOf(saved()))!;
  const sync = { userId: 'u1', householdId: 'h1', revision: 4, base };

  it('is saved together with the numbers', () => {
    expect(parseSaved(JSON.stringify(saved({ sync }))).sync).toEqual(sync);
    expect(parseSaved(JSON.stringify({ ...saved(), sync: { ...sync, base: {} } })).sync).toBeNull();
  });

  it('is picked up from where it used to be stored', () => {
    const old: Record<string, string> = {
      [STORAGE_KEY]: JSON.stringify({ ...saved(), sync: undefined }),
      [OLD_SYNC_KEY]: JSON.stringify(sync),
    };
    expect(loadSaved({ getItem: (k) => old[k] ?? null }).sync?.revision).toBe(4);
  });
});
