import { describe, expect, it } from 'vitest';
import { addChip, jarTotals } from '../logic/game';
import { defaultSaved, loadSaved } from '../logic/storage';
import type { SavedData } from '../logic/storage';
import type { ChipKind, JarId } from '../logic/config';
import { mergeTabs, sameSave } from './tabs';

/** Open the same save in a tab, which gets its own lane of chip ids. */
const open = (d: SavedData) => loadSaved({ getItem: () => JSON.stringify(d) });
const drop = (d: SavedData, jar: JarId, kind: ChipKind): SavedData => ({
  ...d,
  game: addChip(d.game, d.setup, 'household', jar, kind),
});

describe('two tabs on one device', () => {
  const base = drop({ ...defaultSaved(), setupDone: true }, 'housing', '1k');

  it('keeps chips from both, and agrees whichever way round it merges', () => {
    const a = drop(open(base), 'savings', '500');
    const b = drop(open(base), 'fun', '100');
    const merged = mergeTabs(a, b, base);
    expect(jarTotals(merged.game, 'household')).toMatchObject({
      housing: 100_000,
      savings: 50_000,
      fun: 10_000,
    });
    expect(jarTotals(merged.game, 'partnerA')).toMatchObject({ savings: 25_000, fun: 5_000 });
    expect(sameSave(merged, mergeTabs(b, a, base))).toBe(true);
  });

  it('takes the other tab’s character and sound unless they changed here', () => {
    const a: SavedData = { ...open(base), sound: true, activePool: 'bonus' };
    const b: SavedData = { ...open(base), theme: 'bee', activePool: 'partnerA' };
    expect(mergeTabs(a, b, base)).toMatchObject({ sound: true, theme: 'bee', activePool: 'bonus' });
  });

  it('keeps a chip taken out in one tab from coming back in the other', () => {
    const b = { ...base, game: { ...base.game, pools: defaultSaved().game.pools } };
    expect(mergeTabs(open(base), b, base).game.pools.household).toEqual([]);
  });

  it('does not count order, tab or lane as a difference', () => {
    const a = drop(base, 'fun', '25');
    const flipped = {
      ...a,
      activePool: 'bonus' as const,
      game: {
        nextId: 9,
        pools: { ...a.game.pools, household: [...a.game.pools.household].reverse() },
      },
    };
    expect(sameSave(a, flipped)).toBe(true);
    expect(sameSave(a, base)).toBe(false);
  });
});
