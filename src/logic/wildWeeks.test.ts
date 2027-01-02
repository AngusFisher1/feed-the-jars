import { describe, expect, it } from 'vitest';
import { THEMES } from '../themes';
import { WILD_LINES } from '../themes/wildLines';
import { JARS, JAR_IDS } from './config';
import type { JarId } from './config';
import {
  BEND,
  DAYS,
  bank,
  canBorrow,
  cover,
  cueOf,
  dealCards,
  lessonOf,
  parseLastWeeks,
  pass,
  pay,
  resultOf,
  spareTotal,
  startWeeks,
} from './wildWeeks';
import type { WildCard, WildWeeks } from './wildWeeks';

const TOTAL = 980_000;
/** Every jar right on its aim. */
const AIMS = Object.fromEntries(JARS.map((j) => [j.id, (TOTAL * j.target) / 100])) as Record<
  JarId,
  number
>;
const seeds = Array.from({ length: 400 }, (_, i) => i * 7919);

const card = (over: Partial<WildCard>): WildCard => ({
  id: 'x',
  kind: 'bill',
  day: 1,
  jar: 'cars',
  title: '',
  text: '',
  amount: 50_000,
  ...over,
});
const weeks = (cards: WildCard[]): WildWeeks => ({ ...startWeeks(1, AIMS, TOTAL), cards });

describe('dealing', () => {
  it('is the same every time for the same seed', () => {
    expect(dealCards(42, TOTAL)).toEqual(dealCards(42, TOTAL));
    expect(dealCards(42, TOTAL)).not.toEqual(dealCards(43, TOTAL));
  });

  it('gives six different days in order, with a treat and a risk that has room to come back', () => {
    for (const s of seeds) {
      const cards = dealCards(s, TOTAL);
      const days = cards.map((c) => c.day);
      expect(new Set(days).size).toBe(6);
      expect(days).toEqual([...days].sort((a, b) => a - b));
      expect(new Set(cards.map((c) => c.id)).size).toBe(6);
      expect(cards.some((c) => c.kind === 'treat')).toBe(true);
      const risks = cards.filter((c) => c.kind === 'risk');
      expect(risks).toHaveLength(1);
      const back = risks[0]!.later!.card;
      expect(back.day).toBeGreaterThan(risks[0]!.day);
      expect(back.day).toBeLessThanOrEqual(DAYS);
      expect(days).not.toContain(back.day);
      expect(back.amount).toBeGreaterThan(risks[0]!.amount);
    }
  });

  it('sizes everything to the pile, in whole $5 steps', () => {
    for (const total of [100, 90_000, TOTAL]) {
      for (const c of dealCards(5, total)) {
        expect(c.amount).toBeGreaterThan(0);
        expect(c.amount % 500).toBe(0);
      }
    }
  });
});

describe('playing', () => {
  it('leaves rent and bills alone', () => {
    const w = startWeeks(1, AIMS, TOTAL);
    expect(w.spare.housing).toBe(0);
    expect(w.spare.bills).toBe(0);
    expect(w.spare.savings).toBe(AIMS.savings);
    expect(w.spare.cars).toBe(23_500); // 30% of $784, in whole dollars
  });

  it('takes from jars in the order picked', () => {
    const w = weeks([card({})]);
    expect(cover(w, ['cars', 'fun'])).toEqual({ parts: { cars: 23_500, fun: 26_500 }, short: 0 });
    const next = pay(w, ['cars', 'fun']);
    expect(next.spare.cars).toBe(0);
    expect(next.spare.fun).toBe(AIMS.fun - 26_500);
    expect(next.cards).toHaveLength(0);
  });

  it('only allows a credit card when the jars cannot cover something that must be paid', () => {
    const w = weeks([card({})]);
    expect(pay(w, ['cars'])).toBe(w);
    const broke = weeks([card({ amount: spareTotal(w) + 5_000 })]);
    expect(canBorrow(broke)).toBe(true);
    const next = pay(broke, [...JAR_IDS]);
    expect(resultOf(next).owed).toBe(5_000);
    const treat = weeks([card({ kind: 'treat', amount: spareTotal(w) + 5_000 })]);
    expect(pay(treat, [...JAR_IDS])).toBe(treat);
  });

  it('brings a risk back later only when it bites', () => {
    const back = card({ id: 'back', kind: 'bite', day: 3 });
    const risk = (bites: boolean) => card({ kind: 'risk', later: { card: back, bites } });
    const last = card({ id: 'last', day: 9 });
    expect(pass(weeks([risk(true), last])).cards.map((c) => c.id)).toEqual(['back', 'last']);
    expect(pass(weeks([risk(false), last])).cards.map((c) => c.id)).toEqual(['last']);
    expect(pay(weeks([risk(true), last]), ['fun']).cards.map((c) => c.id)).toEqual(['last']);
    expect(cueOf(pass(weeks([risk(true), last])))).toBe('bite');
  });

  it('cannot pass on a bill, and banks a windfall only where money can move', () => {
    const bill = weeks([card({})]);
    expect(pass(bill)).toBe(bill);
    const lucky = weeks([card({ kind: 'windfall' })]);
    expect(bank(lucky, 'housing')).toBe(lucky);
    expect(bank(lucky, 'savings').spare.savings).toBe(AIMS.savings + 50_000);
  });
});

/** Pay everything, keeping half of Savings back for as long as possible. */
function playWell(w: WildWeeks): WildWeeks {
  const order: JarId[] = ['cars', 'groceries', 'cats', 'debt', 'fun', 'savings'];
  while (w.cards.length > 0) {
    const kind = w.cards[0]!.kind;
    let next = kind === 'windfall' ? bank(w, 'savings') : pay(w, order);
    if (next === w) next = pass(w);
    expect(next).not.toBe(w);
    w = next;
  }
  return w;
}

describe('the ending', () => {
  it('always finishes, never overdraws, and can be won or lost', () => {
    const plans: Record<string, Record<JarId, number>> = {
      aims: AIMS,
      thin: { ...AIMS, savings: 49_000, fun: 49_000, housing: 392_000 },
    };
    const wins: Record<string, number> = {};
    for (const [name, jars] of Object.entries(plans)) {
      for (const s of seeds) {
        const end = playWell(startWeeks(s, jars, TOTAL));
        for (const j of JAR_IDS) expect(end.spare[j]).toBeGreaterThanOrEqual(0);
        if (resultOf(end).chips === 3) wins[name] = (wins[name] ?? 0) + 1;
      }
    }
    // Playing carefully with every jar on its aim usually works out; a thin budget rarely does.
    expect(wins.aims! / seeds.length).toBeGreaterThan(0.6);
    expect((wins.thin ?? 0) / seeds.length).toBeLessThan(0.2);
  });

  it('has no savings chip for a budget with no savings', () => {
    const r = resultOf({ ...startWeeks(1, { ...AIMS, savings: 0 }, TOTAL), cards: [] });
    expect(r.savingsPct).toBeNull();
    expect(r.savingsKept).toBe(false);
    expect(lessonOf(r, String)).toContain('without Savings');
  });
});

it('every character has a line for everything', () => {
  for (const id of Object.keys(THEMES) as (keyof typeof THEMES)[]) {
    const lines = Object.values(WILD_LINES[id]);
    expect(new Set(lines).size).toBe(lines.length);
    for (const l of lines) {
      expect(l.length).toBeLessThan(90);
      expect(l).not.toContain('\u2014');
    }
  }
});

it('reads back only a sensible saved round', () => {
  expect(parseLastWeeks({ seed: 5, best: 2 })).toEqual({ seed: 5, best: 2 });
  for (const bad of [null, {}, { seed: 1.5, best: 1 }, { seed: 1, best: 9 }]) {
    expect(parseLastWeeks(bad)).toBeNull();
  }
  expect(Object.keys(BEND)).toHaveLength(JAR_IDS.length);
});
