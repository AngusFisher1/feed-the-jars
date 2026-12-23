import { describe, expect, it } from 'vitest';
import { undoActivity } from './activity';
import { DEFAULT_SETUP } from './config';
import type { ChipKind, JarId } from './config';
import {
  adjust,
  canEndTurn,
  canPlace,
  chipLock,
  doneAdjusting,
  endTurn,
  left,
  newMatch,
  parseMatch,
  place,
  results,
  setWishes,
  sign,
  swap,
  swappable,
  takeBack,
  takeOver,
  toggleHeart,
  undoMove,
  visibleHearts,
} from './couples';
import type { Match } from './couples';
import { addChip, jarTotals, remaining } from './game';
import { saveMatch } from './saveMatch';
import { defaultSaved, parseSaved } from './storage';
import { sharedOf } from '../sync/shared';

const put = (m: Match, ...list: [JarId, ChipKind][]) =>
  list.reduce((x, [jar, kind]) => place(x, jar, kind), m);

/** Both have picked; Partner A is about to play. */
function started(total = 980_000): Match {
  const setup = { ...DEFAULT_SETUP, amounts: { ...DEFAULT_SETUP.amounts, household: total } };
  let m = newMatch(setup, 'household', 0);
  m = takeOver(setWishes(m, ['savings', 'fun']));
  return takeOver(setWishes(m, ['cats', 'debt']));
}

/** A finished $3,000 game, waiting for signatures. */
function finished(): Match {
  let m = started(300_000);
  m = endTurn(put(toggleHeart(m, 'cats'), ['housing', '1k'], ['bills', '500'], ['cats', '500']));
  m = toggleHeart(toggleHeart(takeOver(m), 'savings'), 'cars');
  m = endTurn(put(m, ['savings', '500'], ['fun', '500']));
  return endTurn(takeOver(m));
}

describe('couples mode turns', () => {
  it('takes secret picks from each player in turn, then starts with the first', () => {
    let m = newMatch(DEFAULT_SETUP, 'household', 1);
    expect(setWishes(m, ['fun'])).toBe(m);
    expect(setWishes(m, ['fun', 'fun'])).toBe(m);
    m = setWishes(m, ['fun', 'cats']);
    expect([m.phase, m.turn]).toEqual(['pass', 0]);
    m = takeOver(m);
    expect(m.phase).toBe('wish');
    m = takeOver(setWishes(m, ['debt', 'savings']));
    expect([m.phase, m.turn]).toEqual(['play', 1]);
    expect(m.wishes).toEqual([
      ['debt', 'savings'],
      ['fun', 'cats'],
    ]);
  });

  it('allows three chips a turn and needs at least one', () => {
    const m = started();
    expect(canEndTurn(m)).toBe(false);
    expect(endTurn(m)).toBe(m);
    const full = put(m, ['housing', '1k'], ['bills', '500'], ['cars', '100']);
    expect(canPlace(full, '25')).toBe(false);
    expect(place(full, 'fun', '25')).toBe(full);
    const next = endTurn(full);
    expect([next.phase, next.turn, next.recap.length]).toEqual(['pass', 1, 3]);
    expect(place(next, 'fun', '25')).toBe(next);
  });

  it('keeps Rest locked until 10% is left, but never strands loose change', () => {
    expect(chipLock(started(), 'rest')).toMatch(/10%/);
    let m = put(started(110_000), ['housing', '1k']);
    expect(left(m)).toBe(10_000);
    expect(canPlace(m, 'rest')).toBe(true);
    m = put(started(11_500), ['housing', '100']);
    expect(left(m)).toBe(1_500); // over 10%, but smaller than any other chip
    expect(left(put(m, ['fun', 'rest']))).toBe(0);
  });

  it("moves only the partner's chips, twice a game, and undo gives the swap back", () => {
    let m = put(started(), ['fun', '1k'], ['fun', '500']);
    expect(swappable(m, 'fun')).toBeNull();
    m = takeOver(endTurn(m));
    const moved = swap(m, 'fun', 'savings');
    expect(moved.chips.map((c) => c.jar)).toEqual(['fun', 'savings']);
    expect(left(moved)).toBe(left(m));
    expect(moved.swaps).toEqual([2, 1]);
    expect(canEndTurn(moved)).toBe(false);
    expect(undoMove(moved)).toEqual(m);
    const both = swap(moved, 'fun', 'debt');
    expect(both.swaps[1]).toBe(0);
    expect(swappable(both, 'debt')).toBeNull();
  });

  it('undoes only this turn', () => {
    const m = takeOver(endTurn(put(started(), ['housing', '1k'])));
    expect(undoMove(m)).toBe(m);
    expect(undoMove(put(m, ['fun', '100'])).chips).toEqual(m.chips);
  });

  it('holds two hearts each, and they can move', () => {
    let m = toggleHeart(toggleHeart(started(), 'fun'), 'cars');
    expect(toggleHeart(m, 'debt')).toBe(m);
    m = toggleHeart(toggleHeart(m, 'fun'), 'debt');
    expect(m.hearts).toEqual([['cars', 'debt'], []]);
  });

  it('gives the other player a final turn once the pile is empty', () => {
    let m = put(started(110_000), ['housing', '1k'], ['fun', 'rest']);
    m = endTurn(m);
    expect([m.phase, m.turn, m.lastTurn]).toEqual(['pass', 1, true]);
    m = swap(takeOver(m), 'fun', 'debt');
    expect(endTurn(m).phase).toBe('reveal');
  });

  it('always ends, whatever the pile and however small the chips', () => {
    for (const total of [1, 2_499, 2_500, 97_531, 300_000]) {
      let m = started(total);
      let turns = 0;
      while (m.phase !== 'reveal' && turns++ < 200) {
        const kind = (['25', '100', 'rest'] as const).find((k) => canPlace(m, k));
        if (kind) m = place(m, 'bills', kind);
        m = takeOver(endTurn(m));
      }
      expect([total, m.phase, left(m)]).toEqual([total, 'reveal', 0]);
    }
  });
});

describe('couples mode ending', () => {
  it('keeps hearts secret until the reveal', () => {
    let m = endTurn(put(toggleHeart(started(), 'debt'), ['housing', '1k']));
    expect(m.recap).toEqual([{ type: 'place', jar: 'housing', value: 100_000 }]);
    expect(visibleHearts(m, 'debt')).toEqual([]);
    m = toggleHeart(takeOver(m), 'savings');
    expect(visibleHearts(m, 'debt')).toEqual([]);
    expect(visibleHearts(m, 'savings')).toEqual([1]);
    const after = { ...m, phase: 'adjust' as const };
    expect(visibleHearts(after, 'debt')).toEqual([0]);
  });

  it('loads a game saved when recaps still listed hearts', () => {
    const chip = { type: 'place', jar: 'cars', value: 2_500 };
    const old = { ...started(), heartsAtStart: [], recap: [chip, { type: 'heart', jar: 'cats' }] };
    expect(parseMatch(old)?.recap).toEqual([chip]);
  });

  it('scores hearts on picks, whatever the dollar amounts', () => {
    const r = results(finished());
    expect([r.found, r.of]).toEqual([2, 4]);
    expect(r.seats[0].wishes).toEqual([
      { jar: 'savings', found: true },
      { jar: 'fun', found: false },
    ]);
  });

  it('is won only when both sign, and changes clear the signatures', () => {
    let m = sign(finished(), 0);
    expect(m.phase).toBe('reveal');
    m = adjust(m);
    expect(m.signed).toEqual([false, false]);
    m = takeBack(m, 'fun');
    expect(doneAdjusting(m)).toBe(m);
    m = doneAdjusting(place(m, 'savings', 'rest'));
    expect(m.phase).toBe('reveal');
    expect(results(m).found).toBe(2);
    expect(sign(sign(m, 1), 0).phase).toBe('won');
  });
});

describe('saving a couples game', () => {
  const now = new Date(2026, 5, 5);
  const setup = { ...DEFAULT_SETUP, amounts: { ...DEFAULT_SETUP.amounts, household: 300_000 } };
  const won = () => sign(sign(finished(), 0), 1);
  const before = () => {
    const d = { ...defaultSaved(), setup };
    return { ...d, game: addChip(d.game, setup, 'household', 'cars', '1k') };
  };

  it('replaces the real jars, mirrors to both partners and counts the payday', () => {
    const d = saveMatch(before(), won(), now)!;
    expect(remaining(d.game, setup, 'household')).toBe(0);
    expect(jarTotals(d.game, 'household')).toMatchObject({ cars: 0, housing: 100_000 });
    expect(jarTotals(d.game, 'partnerA').housing).toBe(50_000);
    expect(jarTotals(d.game, 'partnerB').cars).toBe(0);
    expect([d.checkIns.length, d.paydays.length, d.couples]).toEqual([1, 1, null]);
  });

  it('can be undone from History, back to what was there', () => {
    const start = before();
    let d = saveMatch(start, won(), now)!;
    expect(d.activity.map((a) => a.kind)).toEqual(['add', 'add', 'add', 'add', 'add', 'dump']);
    for (const a of d.activity) d = undoActivity(d, a.id)!;
    expect(d.game.pools).toEqual(start.game.pools);
  });

  it('refuses if unsigned, or if pay changed during the game', () => {
    expect(saveMatch(before(), finished(), now)).toBeNull();
    expect(saveMatch({ ...before(), setup: DEFAULT_SETUP }, won(), now)).toBeNull();
  });

  it('survives a reload at every phase, never syncs, and drops a broken save', () => {
    for (const m of [started(), finished(), adjust(finished()), won()]) {
      const d = { ...defaultSaved(), couples: m };
      expect(parseSaved(JSON.stringify(d)).couples).toEqual(m);
      expect(sharedOf(d)).not.toHaveProperty('couples');
    }
    expect(parseMatch({ ...started(), total: 5, chips: finished().chips })).toBeNull();
    expect(parseMatch({ ...started(), turn: 2 })).toBeNull();
    expect(parseMatch({ ...started(), wishes: [['nope'], []] })).toBeNull();
    expect(parseMatch({ version: 1 })).toBeNull();
  });
});
