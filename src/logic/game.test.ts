import { describe, expect, it } from 'vitest';
import { DEFAULT_SETUP } from './config';
import type { Setup } from './config';
import {
  addChip,
  allocated,
  canUndo,
  emptyGame,
  isChipEnabled,
  jarChips,
  jarTotals,
  remaining,
  resetPool,
  splitHalf,
  undoJar,
} from './game';

const setup: Setup = DEFAULT_SETUP; // A $5,000, B $4,800, Household $9,800, Bonus $9,800

describe('addChip basics', () => {
  it('adds fixed chips and reduces the remaining balance in integer cents', () => {
    let s = emptyGame();
    s = addChip(s, setup, 'bonus', 'housing', '1k');
    s = addChip(s, setup, 'bonus', 'fun', '25');
    expect(allocated(s, 'bonus')).toBe(102_500);
    expect(remaining(s, setup, 'bonus')).toBe(980_000 - 102_500);
    expect(Number.isInteger(remaining(s, setup, 'bonus'))).toBe(true);
  });

  it('refuses a chip worth more than what is left', () => {
    const tiny: Setup = { ...setup, amounts: { ...setup.amounts, bonus: 40_000 } };
    const s = addChip(emptyGame(), tiny, 'bonus', 'housing', '500');
    expect(s).toEqual(emptyGame());
    expect(isChipEnabled('500', 40_000)).toBe(false);
    expect(isChipEnabled('100', 40_000)).toBe(true);
  });

  it('bonus pool never mirrors', () => {
    const s = addChip(emptyGame(), setup, 'bonus', 'housing', '1k');
    expect(s.pools.partnerA).toHaveLength(0);
    expect(s.pools.partnerB).toHaveLength(0);
  });
});

describe('Rest chip', () => {
  it('is worth exactly the remaining balance, to the cent', () => {
    const odd: Setup = { ...setup, amounts: { ...setup.amounts, bonus: 123_457 } };
    let s = addChip(emptyGame(), odd, 'bonus', 'housing', '1k');
    s = addChip(s, odd, 'bonus', 'savings', 'rest');
    const last = s.pools.bonus.at(-1)!;
    expect(last.value).toBe(23_457);
    expect(remaining(s, odd, 'bonus')).toBe(0);
  });

  it('is disabled when nothing is left, or when the balance is negative', () => {
    expect(isChipEnabled('rest', 0)).toBe(false);
    expect(isChipEnabled('rest', -500)).toBe(false);
    expect(isChipEnabled('rest', 1)).toBe(true);
  });

  it('disables every chip once the pool hits zero', () => {
    let s = addChip(emptyGame(), setup, 'bonus', 'housing', 'rest');
    const before = s;
    s = addChip(s, setup, 'bonus', 'fun', '25');
    expect(s).toBe(before);
  });
});

describe('Household mirroring', () => {
  it('adds half of each Household chip to each partner, same jar', () => {
    const s = addChip(emptyGame(), setup, 'household', 'groceries', '500');
    expect(jarTotals(s, 'household').groceries).toBe(50_000);
    expect(jarTotals(s, 'partnerA').groceries).toBe(25_000);
    expect(jarTotals(s, 'partnerB').groceries).toBe(25_000);
    expect(s.pools.partnerA[0]).toMatchObject({
      source: 'mirror',
      parentId: s.pools.household[0]!.id,
    });
  });

  it('gives the odd cent to Partner A', () => {
    expect(splitHalf(12_345)).toEqual({ a: 6_173, b: 6_172 });
    expect(splitHalf(1)).toEqual({ a: 1, b: 0 });

    const odd: Setup = { ...setup, amounts: { ...setup.amounts, household: 12_345 } };
    const s = addChip(emptyGame(), odd, 'household', 'bills', 'rest');
    expect(allocated(s, 'partnerA')).toBe(6_173);
    expect(allocated(s, 'partnerB')).toBe(6_172);
    expect(allocated(s, 'partnerA') + allocated(s, 'partnerB')).toBe(12_345);
  });

  it('skips a zero-value mirror for Partner B on a 1-cent chip', () => {
    const odd: Setup = { ...setup, amounts: { ...setup.amounts, household: 1 } };
    const s = addChip(emptyGame(), odd, 'household', 'cats', 'rest');
    expect(s.pools.partnerA).toHaveLength(1);
    expect(s.pools.partnerB).toHaveLength(0);
  });

  it('can push a partner tab negative, and the balance shows it', () => {
    const lopsided: Setup = {
      ...setup,
      amounts: { partnerA: 100_000, partnerB: 900_000, household: 1_000_000, bonus: 0 },
    };
    let s = emptyGame();
    for (let i = 0; i < 4; i++) s = addChip(s, lopsided, 'household', 'housing', '1k');
    expect(remaining(s, lopsided, 'partnerA')).toBe(100_000 - 200_000);
    expect(remaining(s, lopsided, 'partnerB')).toBe(900_000 - 200_000);
    // Every chip on the negative tab is disabled.
    expect(isChipEnabled('25', remaining(s, lopsided, 'partnerA'))).toBe(false);
    const blocked = addChip(s, lopsided, 'partnerA', 'fun', '25');
    expect(blocked).toBe(s);
  });
});

describe('undo and reset across tabs', () => {
  function seeded() {
    let s = emptyGame();
    s = addChip(s, setup, 'household', 'housing', '1k'); // A +500, B +500 mirrored
    s = addChip(s, setup, 'household', 'housing', '100'); // A +50, B +50 mirrored
    s = addChip(s, setup, 'partnerA', 'housing', '25'); // direct on A
    s = addChip(s, setup, 'partnerA', 'fun', '100'); // direct on A
    return s;
  }

  it('Household undo removes the last Household chip and its mirrored halves', () => {
    const s = undoJar(seeded(), 'household', 'housing');
    expect(jarTotals(s, 'household').housing).toBe(100_000);
    expect(jarTotals(s, 'partnerA').housing).toBe(50_000 + 2_500);
    expect(jarTotals(s, 'partnerB').housing).toBe(50_000);
  });

  it('partner undo only touches chips added directly on that tab', () => {
    let s = undoJar(seeded(), 'partnerA', 'housing');
    expect(jarTotals(s, 'partnerA').housing).toBe(55_000); // mirrors intact
    expect(canUndo(s, 'partnerA', 'housing')).toBe(false);
    const again = undoJar(s, 'partnerA', 'housing');
    expect(again).toBe(s); // nothing direct left: no-op
    s = undoJar(s, 'partnerB', 'housing');
    expect(jarTotals(s, 'partnerB').housing).toBe(55_000);
  });

  it('Household reset removes every Household chip and all its mirrors', () => {
    const s = resetPool(seeded(), 'household');
    expect(s.pools.household).toHaveLength(0);
    expect(s.pools.partnerB).toHaveLength(0);
    expect(s.pools.partnerA.every((c) => c.source === 'direct')).toBe(true);
    expect(allocated(s, 'partnerA')).toBe(12_500);
  });

  it('partner reset keeps mirrored chips', () => {
    const s = resetPool(seeded(), 'partnerA');
    expect(s.pools.partnerA.every((c) => c.source === 'mirror')).toBe(true);
    expect(allocated(s, 'partnerA')).toBe(55_000);
    expect(s.pools.household).toHaveLength(2);
  });

  it('jarChips lists mirrored and direct chips in order', () => {
    const chips = jarChips(seeded(), 'partnerA', 'housing');
    expect(chips.map((c) => c.source)).toEqual(['mirror', 'mirror', 'direct']);
  });
});
