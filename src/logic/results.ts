import { JARS, JAR_IDS } from './config';
import type { JarId } from './config';
import type { SharedSplit } from './share';

/**
 * Results card and share card (kit rows 05 and 08). Everything here works from
 * tenths of a percent, so the same code serves a live game and a shared link,
 * and no dollar amount is ever needed.
 */

/** Whole percents that still add up (largest remainder), from tenths of a percent. */
export function wholePercents<K extends string>(tenths: Record<K, number>): Record<K, number> {
  const keys = Object.keys(tenths) as K[];
  const total = keys.reduce((s, k) => s + tenths[k], 0);
  const target = Math.round(total / 10);
  const out = {} as Record<K, number>;
  let sum = 0;
  for (const k of keys) {
    out[k] = Math.floor(tenths[k] / 10);
    sum += out[k];
  }
  const order = [...keys].sort((a, b) => (tenths[b] % 10) - (tenths[a] % 10));
  for (let i = 0; sum < target && i < order.length; i++, sum++) out[order[i]!] += 1;
  return out;
}

export type GroupId = 'saveDebt' | 'needs' | 'fun' | 'cats';

export interface ResultGroup {
  id: GroupId;
  label: string;
  note: string;
  pct: number;
  color: string;
}

const GROUP_JARS: Record<GroupId, readonly JarId[]> = {
  saveDebt: ['savings', 'debt'],
  needs: ['housing', 'bills', 'groceries', 'cars'],
  fun: ['fun'],
  cats: ['cats'],
};

export function groupTenths(split: SharedSplit): Record<GroupId, number> {
  const sum = (ids: readonly JarId[]) => ids.reduce((s, j) => s + split[j], 0);
  return {
    saveDebt: sum(GROUP_JARS.saveDebt),
    needs: sum(GROUP_JARS.needs),
    fun: sum(GROUP_JARS.fun),
    cats: sum(GROUP_JARS.cats),
  };
}

export function resultGroups(split: SharedSplit): ResultGroup[] {
  const t = groupTenths(split);
  const pct = wholePercents(t);
  // Notes follow the kit's results card: 12% fun reads guilt-free, 6% cat tax reasonable.
  const funNote = t.fun < 50 ? 'lean' : t.fun <= 150 ? 'guilt-free' : 'living a little';
  return [
    {
      id: 'saveDebt',
      label: 'Savings + debt',
      note: 'goal 20%',
      pct: pct.saveDebt,
      color: 'var(--jar-savings)',
    },
    {
      id: 'needs',
      label: 'Needs',
      note: 'housing, bills, food, cars',
      pct: pct.needs,
      color: 'var(--jar-housing)',
    },
    { id: 'fun', label: 'Fun money', note: funNote, pct: pct.fun, color: 'var(--jar-fun)' },
    {
      id: 'cats',
      label: 'Cat tax',
      note: t.cats <= 80 ? 'reasonable' : 'the cats are thriving',
      pct: pct.cats,
      color: 'var(--jar-cats)',
    },
  ];
}

export interface Grade {
  letter: string;
  headline: string;
  reason: string;
  /** Savings + debt as a whole percent, for the goblin's share-card line. */
  saveDebtPct: number;
}

const LETTERS = ['C', 'B-', 'B', 'B+', 'A-', 'A', 'A+'] as const;

/**
 * A friendly grade. Points for savings + debt (up to 3), needs (up to 2) and fun in the
 * 5 to 10% sweet spot (1). The floor is a C: finishing at all is the hard part.
 */
export function gradeSplit(split: SharedSplit, character = 'goblin'): Grade {
  const t = groupTenths(split);
  let score = 0;
  score += t.saveDebt >= 200 ? 3 : t.saveDebt >= 150 ? 2 : t.saveDebt >= 100 ? 1 : 0;
  score += t.needs <= 500 ? 2 : t.needs <= 600 ? 1 : 0;
  score += t.fun >= 50 && t.fun <= 100 ? 1 : 0;
  const letter = LETTERS[score]!;
  const headline =
    score >= 4
      ? 'So proud I could eat a receipt.'
      : score >= 2
        ? `Solid split. The ${character} nods approvingly.`
        : 'Every dollar has a job. That is the hard part.';
  const reason =
    t.saveDebt >= 200
      ? 'Savings plus debt cleared the 20% bar.'
      : t.needs <= 500
        ? 'Needs stayed at half of take-home or less.'
        : 'Next payday, a little more for savings lifts the grade.';
  return { letter, headline, reason, saveDebtPct: wholePercents(t).saveDebt };
}

/** Whole percents for each jar, in jar order, for the share card's list. */
export function jarPercents(split: SharedSplit): { id: JarId; name: string; pct: number }[] {
  const pct = wholePercents(Object.fromEntries(JAR_IDS.map((j) => [j, split[j]])) as SharedSplit);
  return JARS.map((j) => ({ id: j.id, name: j.name, pct: pct[j.id] }));
}
