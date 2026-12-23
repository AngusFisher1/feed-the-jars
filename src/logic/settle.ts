import { awardBadges, earnedNow, savingsToBills } from './badges';
import type { BadgeId, CheckIn, EarnedBadges } from './badges';
import type { PoolId } from './config';
import { summarize } from './game';
import type { GameState } from './game';
import type { Payday } from './paydays';
import type { SavedData } from './storage';
import { periodOf, streakState, toDay } from './streaks';

export interface Settled {
  checkIns: CheckIn[];
  badges: EarnedBadges;
  /** Badges earned just now. */
  fresh: BadgeId[];
  /** The record to keep, when this move finished the pool. */
  payday: Payday | null;
}

/**
 * Progress after a move. Finishing a pool checks in this payday (once per payday, whichever
 * pool finishes first) and records how it was split.
 */
export function settle(
  data: SavedData,
  game: GameState,
  pool: PoolId,
  now: Date,
  finished: boolean,
): Settled {
  const today = toDay(now);
  const current = periodOf(now, data.paydayAnchor ?? today);
  const summary = summarize(game, data.setup, pool);
  const streakOf = (list: CheckIn[]) =>
    streakState(
      list.map((c) => c.period),
      current,
    );
  const checkIns =
    finished && !streakOf(data.checkIns).checkedInThisPeriod
      ? [
          ...data.checkIns,
          {
            period: current,
            day: today,
            pool,
            savingsToBills: savingsToBills(summary.jars.savings, summary.jars.bills),
          },
        ]
      : data.checkIns;
  const { earned, fresh } = awardBadges(
    data.badges,
    earnedNow({ game, setup: data.setup, pool, history: checkIns, streak: streakOf(checkIns) }),
    current,
    today,
  );
  return {
    checkIns,
    badges: earned,
    fresh,
    payday: finished
      ? { day: today, at: Date.now(), pool, total: summary.total, jars: summary.jars }
      : null,
  };
}
