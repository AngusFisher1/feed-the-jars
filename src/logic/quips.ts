import type { PoolSummary } from './game';
import { formatCents } from './money';

export type GoblinMood = 'hungry' | 'angry' | 'happy';

export type QuipId =
  | 'empty'
  | 'overBudget'
  | 'doneProud'
  | 'doneGrudging'
  | 'doneFine'
  | 'catsOverGroceries'
  | 'funHeavy'
  | 'housingHeavy'
  | 'debtNoSavings'
  | 'almostDone'
  | 'default';

export interface Quip {
  id: QuipId;
  text: string;
  mood: GoblinMood;
}

export interface QuipContext {
  /** True when this tab's overspend comes from Household mirroring. */
  fromMirroring?: boolean;
}

/**
 * The Budget Goblin's running commentary. Rules are checked in priority
 * order; thresholds use integer math so there is no float drift.
 */
export function goblinQuip(s: PoolSummary, ctx: QuipContext = {}): Quip {
  const { total, allocated, remaining: rem, jars: t } = s;

  if (allocated === 0) {
    return {
      id: 'empty',
      mood: 'hungry',
      text: 'Gimme jobs for these dollars. They are just lying around on the felt doing nothing. Disgusting.',
    };
  }

  if (rem < 0) {
    return {
      id: 'overBudget',
      mood: 'angry',
      text: ctx.fromMirroring
        ? `Household chips pushed this tab ${formatCents(-rem)} into the red. Somebody is covering more than half.`
        : `You pushed this pile ${formatCents(-rem)} into the red. That money does not exist. Take some back.`,
    };
  }

  if (rem === 0) {
    const sd = t.savings + t.debt;
    const sdPct = total > 0 ? Math.round((sd * 100) / total) : 0;
    if (sd * 5 >= total) {
      return {
        id: 'doneProud',
        mood: 'happy',
        text: `Every dollar has a job AND ${sdPct}% went to savings plus debt. I am so proud I could eat a receipt.`,
      };
    }
    if (t.fun > t.savings) {
      return {
        id: 'doneGrudging',
        mood: 'happy',
        text: 'Every dollar is employed, but fun money beat savings. The goblin will allow it. This once.',
      };
    }
    return {
      id: 'doneFine',
      mood: 'happy',
      text: `Every dollar has a job. Savings plus debt is only ${sdPct}% though. The goblin is fine. Totally fine.`,
    };
  }

  if (t.cats > t.groceries) {
    return {
      id: 'catsOverGroceries',
      mood: 'hungry',
      text: 'The cats are now outspending the humans on food. Bold household strategy.',
    };
  }
  if (t.fun * 10 > total * 3) {
    return {
      id: 'funHeavy',
      mood: 'hungry',
      text: 'That much fun money? I respect the chaos. Your future self is writing a strongly worded letter.',
    };
  }
  if (t.housing * 20 > total * 7) {
    return {
      id: 'housingHeavy',
      mood: 'hungry',
      text: 'Housing is eating over a third of the pile. House-poor goblin noises.',
    };
  }
  if (t.debt > 0 && t.savings === 0) {
    return {
      id: 'debtNoSavings',
      mood: 'hungry',
      text: 'Smashing debt, love it. Maybe toss a chip in savings so the next surprise bill does not smash you.',
    };
  }
  if (rem < 2_500) {
    return {
      id: 'almostDone',
      mood: 'hungry',
      text: `Only ${formatCents(rem)} left. Grab the gold Rest chip and finish me off.`,
    };
  }
  return {
    id: 'default',
    mood: 'hungry',
    text: `${formatCents(rem)} is still unemployed. Put it to work.`,
  };
}
