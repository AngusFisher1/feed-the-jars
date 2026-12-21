import { describe, expect, it } from 'vitest';
import { DEFAULT_SETUP } from './config';
import type { ChipKind, JarId, PoolId, Setup } from './config';
import {
  BADGES,
  BADGE_IDS,
  awardBadges,
  closestLocked,
  earnedNow,
  isEarned,
  RAINY_DAY_PAYDAYS,
  savingsToBills,
  savingsBeforeFun,
} from './badges';
import type { BadgeContext, BadgeId, CheckIn } from './badges';
import { addChip, emptyGame } from './game';
import type { GameState } from './game';
import { gradeSplit, jarPercents, resultGroups, wholePercents } from './results';
import { toTenths } from './share';
import { streakState } from './streaks';

/** $1,000.00 pools keep the arithmetic readable. Sample numbers only. */
const SETUP: Setup = {
  ...DEFAULT_SETUP,
  amounts: { household: 100_000, partnerA: 60_000, partnerB: 60_000, bonus: 100_000 },
};

function play(moves: [JarId, ChipKind][], pool: PoolId = 'bonus', setup = SETUP): GameState {
  let g = emptyGame();
  for (const [jar, kind] of moves) {
    const next = addChip(g, setup, pool, jar, kind);
    if (next === g) throw new Error(`move not allowed: ${kind} -> ${jar}`);
    g = next;
  }
  return g;
}

function ctx(game: GameState, over: Partial<BadgeContext> = {}): BadgeContext {
  return {
    game,
    setup: SETUP,
    pool: 'bonus',
    history: [],
    streak: streakState([], 0),
    ...over,
  };
}

const has = (c: BadgeContext, id: BadgeId) => isEarned(id, c);

describe('badge definitions', () => {
  it('are the 12 from the kit, with rules and hints', () => {
    expect(BADGES.map((b) => b.id)).toEqual([...BADGE_IDS]);
    expect(BADGES).toHaveLength(12);
    for (const b of BADGES) {
      expect(b.rule.length).toBeGreaterThan(10);
      expect(b.hint.length).toBeGreaterThan(5);
    }
    expect(BADGES.find((b) => b.id === 'centsPerfect')!.rule).toBe(
      'Landed exactly on $0.00 with the Rest chip.',
    );
  });

  it('none reward spending more or playing longer than a payday', () => {
    const text = BADGES.map((b) => `${b.rule} ${b.hint}`)
      .join(' ')
      .toLowerCase();
    expect(text).not.toMatch(/spend more|minutes|hours|daily|every day/);
  });
});

describe('badge rules', () => {
  it('First Job: any chip placed', () => {
    expect(has(ctx(emptyGame()), 'firstJob')).toBe(false);
    expect(has(ctx(play([['groceries', '25']])), 'firstJob')).toBe(true);
  });

  it('Paid Yourself First: savings target reached before any fun chip', () => {
    // Savings target is 15% of $1,000 = $150.
    const good = play([
      ['savings', '100'],
      ['savings', '25'],
      ['savings', '25'],
      ['fun', '100'],
    ]);
    expect(savingsBeforeFun(good.pools.bonus)).toBe(15_000);
    expect(has(ctx(good), 'paidYourselfFirst')).toBe(true);
    const late = play([
      ['fun', '25'],
      ['savings', '100'],
      ['savings', '100'],
    ]);
    expect(has(ctx(late), 'paidYourselfFirst')).toBe(false);
  });

  it('Debt Smasher: debt jar at its target', () => {
    expect(has(ctx(play([['debt', '100']])), 'debtSmasher')).toBe(true);
    expect(has(ctx(play([['debt', '25']])), 'debtSmasher')).toBe(false);
  });

  it('20% Club: savings plus debt at 20% or more', () => {
    expect(
      has(
        ctx(
          play([
            ['savings', '100'],
            ['debt', '100'],
          ]),
        ),
        'twentyClub',
      ),
    ).toBe(true);
    expect(has(ctx(play([['savings', '100']])), 'twentyClub')).toBe(false);
  });

  it('Cents Perfect: exactly $0.00, last chip is Rest', () => {
    expect(
      has(
        ctx(
          play([
            ['housing', '500'],
            ['savings', 'rest'],
          ]),
        ),
        'centsPerfect',
      ),
    ).toBe(true);
    expect(
      has(
        ctx(
          play([
            ['housing', '500'],
            ['savings', '500'],
          ]),
        ),
        'centsPerfect',
      ),
    ).toBe(false);
  });

  it('Balanced Household: household done, both partner tabs in the black', () => {
    const g = play([['housing', '1k']], 'household');
    const c = ctx(g, { pool: 'household' });
    expect(has(c, 'balancedHousehold')).toBe(true);
    const tight: Setup = { ...SETUP, amounts: { ...SETUP.amounts, partnerA: 40_000 } };
    expect(has({ ...c, setup: tight }, 'balancedHousehold')).toBe(false);
  });

  it('Cat Tax Evader, Needs First and Guilt-Free Fun judge a finished split', () => {
    const finished = play([
      ['housing', '100'],
      ['housing', '100'],
      ['housing', '100'],
      ['groceries', '100'],
      ['savings', '100'],
      ['savings', '100'],
      ['savings', '100'],
      ['debt', '100'],
      ['fun', '25'],
      ['fun', '25'],
      ['fun', '25'],
      ['cats', '25'],
      ['bills', 'rest'],
    ]);
    const c = ctx(finished);
    expect(has(c, 'catTaxEvader')).toBe(true); // 2.5%
    expect(has(c, 'needsFirst')).toBe(true); // 50%
    expect(has(c, 'guiltFreeFun')).toBe(true); // 7.5%, savings 30%
    const unfinished = play([['cats', '25']]);
    expect(has(ctx(unfinished), 'catTaxEvader')).toBe(false);
  });

  it('Rainy Day Fund: savings over time reach 3 months of bills', () => {
    // Bills of $120 a payday make 3 months of bills $780, i.e. 6.5 paydays of bills.
    const day = (period: number, savings: number): CheckIn => ({
      period,
      day: '2026-10-09',
      pool: 'household',
      savingsToBills: savingsToBills(savings, 12_000),
    });
    expect(RAINY_DAY_PAYDAYS).toBe(6.5);
    const history = [day(0, 30_000), day(1, 30_000)];
    expect(has(ctx(emptyGame(), { history }), 'rainyDay')).toBe(false);
    expect(has(ctx(emptyGame(), { history: [...history, day(2, 17_999)] }), 'rainyDay')).toBe(
      false,
    );
    expect(has(ctx(emptyGame(), { history: [...history, day(2, 18_000)] }), 'rainyDay')).toBe(true);
  });

  it('Rainy Day Fund ignores paydays with an empty Bills jar', () => {
    expect(savingsToBills(5_000, 0)).toBeNull();
    expect(savingsToBills(1, 3)).toBe(0.3333);
  });

  it('Steady Hands and Full Year count paydays, not days', () => {
    expect(has(ctx(emptyGame(), { streak: streakState([0, 1, 2], 2) }), 'steadyHands')).toBe(true);
    expect(has(ctx(emptyGame(), { streak: streakState([0, 2, 4], 4) }), 'steadyHands')).toBe(false);
    const year = Array.from({ length: 26 }, (_, i) => i * 2);
    expect(has(ctx(emptyGame(), { streak: streakState(year, 51) }), 'fullYear')).toBe(true);
  });
});

describe('awarding and the trophy case', () => {
  it('awards once per pay period and reports what is new', () => {
    const a = awardBadges({}, ['firstJob'], 3, '2026-12-18');
    expect(a.fresh).toEqual(['firstJob']);
    const again = awardBadges(a.earned, ['firstJob'], 3, '2026-12-18');
    expect(again.earned).toBe(a.earned);
    expect(again.fresh).toEqual([]);
    const next = awardBadges(a.earned, ['firstJob'], 4, '2027-01-01');
    expect(next.earned.firstJob).toMatchObject({ paydays: 2, firstDay: '2026-12-18' });
    expect(next.fresh).toEqual([]);
  });

  it('surfaces the closest locked badge with progress', () => {
    const c = ctx(play([['debt', '25']]));
    const earned = awardBadges({}, earnedNow(c), 0, '2026-12-18').earned;
    const closest = closestLocked(c, earned)!;
    expect(earned.firstJob).toBeTruthy();
    expect(earned[closest.id]).toBeUndefined();
    expect(closest.progress).toBeGreaterThan(0);
    expect(closest.progress).toBeLessThan(1);
  });
});

describe('results', () => {
  const split = toTenths(
    {
      housing: 30_000,
      groceries: 9_000,
      cars: 8_000,
      bills: 11_000,
      debt: 10_000,
      savings: 14_000,
      fun: 12_000,
      cats: 6_000,
    },
    100_000,
  );

  it('groups jars the way the results card does, adding up to 100', () => {
    const groups = resultGroups(split);
    expect(groups.map((g) => g.pct)).toEqual([24, 58, 12, 6]);
    expect(groups.map((g) => g.note)).toEqual([
      'goal 20%',
      'housing, bills, food, cars',
      'guilt-free',
      'reasonable',
    ]);
  });

  it('grades the kit sample an A-', () => {
    expect(gradeSplit(split)).toMatchObject({
      letter: 'A-',
      headline: 'So proud I could eat a receipt.',
      reason: 'Savings plus debt cleared the 20% bar.',
      saveDebtPct: 24,
    });
  });

  it('never grades below C', () => {
    const allFun = toTenths({ ...split, fun: 100_000 } as never, 100_000);
    expect(gradeSplit(allFun).letter).toMatch(/^[ABC]/);
  });

  it('whole percents add up despite rounding', () => {
    const p = wholePercents({ a: 333, b: 333, c: 334 });
    expect(p.a + p.b + p.c).toBe(100);
    expect(jarPercents(split).reduce((s, j) => s + j.pct, 0)).toBe(100);
  });
});
