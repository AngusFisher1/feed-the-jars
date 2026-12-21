import type { PoolId, Setup } from './config';
import { allocated, remaining, summarize } from './game';
import type { ChipEntry, GameState, PoolSummary } from './game';
import type { Cents } from './money';
import { jarTarget } from './progress';
import type { StreakState } from './streaks';

/** One finished payday: the pool that hit $0.00 and what Rainy Day Fund needs to know. */
/**
 * One finished payday. Deliberately holds no dollar amounts, so the history can sync to an
 * account without exposing pay: savings are kept as a ratio of that payday's bills.
 */
export interface CheckIn {
  period: number;
  day: string;
  pool: PoolId;
  /** Savings jar divided by Bills jar for that payday (4 decimals); null when Bills was empty. */
  savingsToBills: number | null;
}

export interface BadgeContext {
  game: GameState;
  setup: Setup;
  /** The pool being judged (the one on screen, or the one that just finished). */
  pool: PoolId;
  history: readonly CheckIn[];
  streak: StreakState;
}

export const BADGE_IDS = [
  'paidYourselfFirst',
  'debtSmasher',
  'twentyClub',
  'centsPerfect',
  'balancedHousehold',
  'catTaxEvader',
  'needsFirst',
  'rainyDay',
  'guiltFreeFun',
  'firstJob',
  'steadyHands',
  'fullYear',
] as const;
export type BadgeId = (typeof BADGE_IDS)[number];

export interface BadgeDef {
  id: BadgeId;
  title: string;
  glyph: string;
  bg: string;
  fg: string;
  /** Exactly as written in the kit (row 06). */
  rule: string;
  /** Plain-language hint shown on a locked slot (row 07). */
  hint: string;
}

export const BADGES: readonly BadgeDef[] = [
  {
    id: 'paidYourselfFirst',
    title: 'Paid Yourself First',
    glyph: '1st',
    bg: '#ffd54f',
    fg: '#1d1d1d',
    rule: 'Filled Savings before any Fun money.',
    hint: 'Fill Savings before any Fun money.',
  },
  {
    id: 'debtSmasher',
    title: 'Debt Smasher',
    glyph: '-$',
    bg: '#c62828',
    fg: '#ffffff',
    rule: 'Filled the Debt smash jar to its target.',
    hint: 'Fill Debt smash to its target.',
  },
  {
    id: 'twentyClub',
    title: '20% Club',
    glyph: '20%',
    bg: '#2f6fd6',
    fg: '#ffffff',
    rule: 'Savings plus debt at 20% or more.',
    hint: 'Put 20% or more into savings plus debt.',
  },
  {
    id: 'centsPerfect',
    title: 'Cents Perfect',
    glyph: '.00',
    bg: '#f2c94c',
    fg: '#1d1d1d',
    rule: 'Landed exactly on $0.00 with the Rest chip.',
    hint: 'Finish on exactly $0.00 with the Rest chip.',
  },
  {
    id: 'balancedHousehold',
    title: 'Balanced Household',
    glyph: '50/50',
    bg: '#6b4de6',
    fg: '#ffffff',
    rule: 'Split Household evenly with both tabs in the black.',
    hint: 'Split Household 50/50, both tabs in the black.',
  },
  {
    id: 'catTaxEvader',
    title: 'Cat Tax Evader',
    glyph: 'PURR',
    bg: '#8d6e63',
    fg: '#ffffff',
    rule: 'Kept Cat tax under 3%. The cats will survive.',
    hint: 'Keep Cat tax under 3%.',
  },
  {
    id: 'needsFirst',
    title: 'Needs First',
    glyph: '50',
    bg: '#ff8a65',
    fg: '#1d1d1d',
    rule: 'Needs at or under half of take-home.',
    hint: 'Needs at or under half of take-home.',
  },
  {
    id: 'rainyDay',
    title: 'Rainy Day Fund',
    glyph: '3MO',
    bg: '#4fc3f7',
    fg: '#1d1d1d',
    rule: 'Savings reached 3 months of bills over time.',
    hint: 'Save 3 months of bills.',
  },
  {
    id: 'guiltFreeFun',
    title: 'Guilt-Free Fun',
    glyph: 'FUN',
    bg: '#f48fb1',
    fg: '#1d1d1d',
    rule: 'Fun money 5 to 10% with savings on track.',
    hint: 'Fun 5 to 10% with savings on track.',
  },
  {
    id: 'firstJob',
    title: 'First Job',
    glyph: '$1',
    bg: '#aed581',
    fg: '#1d1d1d',
    rule: 'Gave your very first dollar a job.',
    hint: 'Give your first dollar a job.',
  },
  {
    id: 'steadyHands',
    title: 'Steady Hands',
    glyph: 'x3',
    bg: '#ce93d8',
    fg: '#1d1d1d',
    rule: 'Checked in 3 paydays in a row.',
    hint: 'Check in 3 paydays in a row.',
  },
  {
    id: 'fullYear',
    title: 'Full Year',
    glyph: '26',
    bg: '#ffb74d',
    fg: '#1d1d1d',
    rule: '26 check-ins: a whole year of paydays.',
    hint: '26 paycheck check-ins.',
  },
];

export function badgeDef(id: BadgeId): BadgeDef {
  return BADGES.find((b) => b.id === id)!;
}

/* ---------- Helpers ---------- */

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
const ratio = (part: number, whole: number) => (whole > 0 ? clamp01(part / whole) : 0);

/** Housing, bills, food and cars, as the results card groups them. */
export function needsTotal(s: PoolSummary): Cents {
  return s.jars.housing + s.jars.groceries + s.jars.cars + s.jars.bills;
}

function isFinished(s: PoolSummary): boolean {
  return s.total > 0 && s.allocated > 0 && s.remaining === 0;
}

/** How far the pool is toward $0.00, for ranking result-based badges by closeness. */
const finishProgress = (s: PoolSummary) => ratio(s.allocated, s.total) * 0.99;

/** Savings (in cents) placed before the first Fun chip, in placement order. */
export function savingsBeforeFun(chips: readonly ChipEntry[]): Cents {
  let total = 0;
  for (const c of [...chips].sort((a, b) => a.id - b.id)) {
    if (c.jar === 'fun') break;
    if (c.jar === 'savings') total += c.value;
  }
  return total;
}

/** Three months of bills, in biweekly paydays of bills: 26 paydays a year, so 3/12 of 26. */
export const RAINY_DAY_PAYDAYS = (26 * 3) / 12;

/** Savings as a multiple of that payday's bills, rounded to 4 decimals. */
export function savingsToBills(savings: Cents, bills: Cents): number | null {
  return bills > 0 ? Math.round((savings / bills) * 10_000) / 10_000 : null;
}

/** Paydays' worth of bills saved across every check-in. */
export function billsSavedOverTime(history: readonly CheckIn[]): number {
  return history.reduce((sum, c) => sum + (c.savingsToBills ?? 0), 0);
}

/* ---------- Rules ---------- */

interface Rule {
  earned: (c: BadgeContext, s: PoolSummary) => boolean;
  /** 0 to 1; how close a locked badge is. */
  progress: (c: BadgeContext, s: PoolSummary) => number;
}

const RULES: Record<BadgeId, Rule> = {
  paidYourselfFirst: {
    earned: (c, s) => {
      const target = jarTarget('savings', s.total);
      return target > 0 && savingsBeforeFun(c.game.pools[c.pool]) >= target;
    },
    progress: (c, s) =>
      ratio(savingsBeforeFun(c.game.pools[c.pool]), jarTarget('savings', s.total)),
  },
  debtSmasher: {
    earned: (_c, s) => {
      const target = jarTarget('debt', s.total);
      return target > 0 && s.jars.debt >= target;
    },
    progress: (_c, s) => ratio(s.jars.debt, jarTarget('debt', s.total)),
  },
  twentyClub: {
    earned: (_c, s) => s.total > 0 && (s.jars.savings + s.jars.debt) * 5 >= s.total,
    progress: (_c, s) => ratio((s.jars.savings + s.jars.debt) * 5, s.total),
  },
  centsPerfect: {
    earned: (c, s) => {
      if (!isFinished(s)) return false;
      const own = c.game.pools[c.pool].filter((x) => x.source !== 'mirror');
      const last = own.reduce<ChipEntry | null>((m, x) => (!m || x.id > m.id ? x : m), null);
      return last?.kind === 'rest';
    },
    progress: (_c, s) => finishProgress(s),
  },
  balancedHousehold: {
    earned: (c) => {
      const { game, setup } = c;
      const h = summarize(game, setup, 'household');
      const mirrored = (p: PoolId) => game.pools[p].some((x) => x.source === 'mirror');
      return (
        isFinished(h) &&
        remaining(game, setup, 'partnerA') >= 0 &&
        remaining(game, setup, 'partnerB') >= 0 &&
        mirrored('partnerA') &&
        mirrored('partnerB')
      );
    },
    progress: (c) => {
      const inBlack =
        remaining(c.game, c.setup, 'partnerA') >= 0 && remaining(c.game, c.setup, 'partnerB') >= 0;
      // A partner tab in the red is a real obstacle, so it counts for half.
      return (
        ratio(allocated(c.game, 'household'), c.setup.amounts.household) * (inBlack ? 0.99 : 0.5)
      );
    },
  },
  catTaxEvader: {
    earned: (_c, s) => isFinished(s) && s.jars.cats * 100 < s.total * 3,
    progress: (_c, s) => (s.jars.cats * 100 < s.total * 3 ? finishProgress(s) : 0),
  },
  needsFirst: {
    earned: (_c, s) => isFinished(s) && needsTotal(s) * 2 <= s.total,
    progress: (_c, s) =>
      needsTotal(s) * 2 <= s.total ? finishProgress(s) : ratio(s.total, needsTotal(s) * 2),
  },
  rainyDay: {
    // Same rule as "3 months of bills" when bills hold steady, and fair when they change.
    earned: (c) => billsSavedOverTime(c.history) >= RAINY_DAY_PAYDAYS,
    progress: (c) => ratio(billsSavedOverTime(c.history), RAINY_DAY_PAYDAYS),
  },
  guiltFreeFun: {
    earned: (_c, s) =>
      isFinished(s) &&
      s.jars.fun * 20 >= s.total &&
      s.jars.fun * 10 <= s.total &&
      s.jars.savings >= jarTarget('savings', s.total),
    progress: (_c, s) =>
      s.jars.fun * 10 > s.total
        ? 0
        : (ratio(s.jars.fun * 20, s.total) + ratio(s.jars.savings, jarTarget('savings', s.total))) /
          2,
  },
  firstJob: {
    earned: (c) =>
      c.history.length > 0 || Object.values(c.game.pools).some((chips) => chips.length > 0),
    progress: (c) => (RULES.firstJob.earned(c, summarize(c.game, c.setup, c.pool)) ? 1 : 0),
  },
  steadyHands: {
    earned: (c) => c.streak.longestRun >= 3,
    progress: (c) => ratio(Math.max(c.streak.run, c.streak.longestRun), 3),
  },
  fullYear: {
    earned: (c) => c.streak.count >= 26,
    progress: (c) => ratio(c.streak.count, 26),
  },
};

export function isEarned(id: BadgeId, ctx: BadgeContext): boolean {
  return RULES[id].earned(ctx, summarize(ctx.game, ctx.setup, ctx.pool));
}

export function badgeProgress(id: BadgeId, ctx: BadgeContext): number {
  return RULES[id].progress(ctx, summarize(ctx.game, ctx.setup, ctx.pool));
}

export function earnedNow(ctx: BadgeContext): BadgeId[] {
  return BADGE_IDS.filter((id) => isEarned(id, ctx));
}

/* ---------- Persistence shape ---------- */

export interface BadgeRecord {
  firstDay: string;
  /** Paydays on which it was earned ("Earned on 2 paydays"). */
  paydays: number;
  lastPeriod: number;
}
export type EarnedBadges = Partial<Record<BadgeId, BadgeRecord>>;

/**
 * Add badges earned in this state. Each counts at most once per pay period.
 * Returns the same object when nothing changed, plus the ids that are new to the shelf.
 */
export function awardBadges(
  earned: EarnedBadges,
  ids: readonly BadgeId[],
  period: number,
  day: string,
): { earned: EarnedBadges; fresh: BadgeId[] } {
  let next = earned;
  const fresh: BadgeId[] = [];
  for (const id of ids) {
    const rec = next[id];
    if (rec && rec.lastPeriod === period) continue;
    if (!rec) fresh.push(id);
    next = {
      ...next,
      [id]: rec
        ? { ...rec, paydays: rec.paydays + 1, lastPeriod: period }
        : { firstDay: day, paydays: 1, lastPeriod: period },
    };
  }
  return { earned: next, fresh };
}

export interface ClosestBadge {
  id: BadgeId;
  progress: number;
  /** "About N more paydays at your pace", when there is a pace to measure. */
  paydaysLeft: number | null;
}

/** The locked badge closest to unlocking, for the trophy case's "Closest next". */
export function closestLocked(ctx: BadgeContext, earned: EarnedBadges): ClosestBadge | null {
  let best: ClosestBadge | null = null;
  for (const id of BADGE_IDS) {
    if (earned[id]) continue;
    const progress = badgeProgress(id, ctx);
    if (!best || progress > best.progress) best = { id, progress, paydaysLeft: null };
  }
  if (!best) return null;
  return { ...best, paydaysLeft: paydaysLeft(best.id, ctx) };
}

function paydaysLeft(id: BadgeId, ctx: BadgeContext): number | null {
  const n = ctx.history.length;
  if (id === 'fullYear') return Math.max(0, 26 - ctx.streak.count);
  if (id === 'steadyHands') return Math.max(0, 3 - ctx.streak.run);
  if (id === 'rainyDay' && n > 0) {
    const saved = billsSavedOverTime(ctx.history);
    const perPayday = saved / n;
    const gap = RAINY_DAY_PAYDAYS - saved;
    return perPayday > 0 ? Math.max(1, Math.ceil(gap / perPayday)) : null;
  }
  return null;
}
