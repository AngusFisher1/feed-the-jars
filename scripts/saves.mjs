/* The made-up paydays that the picture scripts open the game with. */

/** Mostly assigned, with every jar but Cars + gas holding something. */
export const PLAYING = [
  ['housing', '1k', 2],
  ['housing', '500', 1],
  ['groceries', '100', 7],
  ['bills', '500', 2],
  ['debt', '500', 1],
  ['savings', '1k', 1],
  ['savings', '100', 3],
  ['fun', '25', 16],
  ['cats', '100', 3],
];

/** One Rest chip away from $0.00. */
export const FINISHED = [
  ['housing', '1k', 2],
  ['housing', '500', 1],
  ['groceries', '500', 2],
  ['cars', '500', 1],
  ['cars', '100', 2],
  ['bills', '1k', 1],
  ['debt', '500', 2],
  ['savings', '1k', 1],
  ['savings', '500', 1],
  ['cats', '100', 4],
  ['fun', '100', 6],
];

/** Every dollar placed. */
export const FULL = [...FINISHED, ['housing', '100', 4], ['bills', '100', 7]];

const DAY = 86_400_000;
const iso = (time) => {
  const d = new Date(time);
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};

/** That many paydays in a row up to this week, and the badges someone would have by then. */
export function streakOf(count) {
  const first = Date.now() - ((count - 1) * 14 + 5) * DAY;
  const badge = (paydays, last = count - 1) => ({
    firstDay: iso(first + (last - paydays + 1) * 14 * DAY),
    paydays,
    lastPeriod: last,
  });
  return {
    paydayAnchor: iso(first),
    checkIns: Array.from({ length: count }, (_, period) => ({
      period,
      day: iso(first + period * 14 * DAY),
      pool: 'household',
      savingsToBills: 1.2,
    })),
    badges: {
      paidYourselfFirst: badge(3),
      debtSmasher: badge(2),
      twentyClub: badge(4),
      centsPerfect: badge(5),
      needsFirst: badge(2),
      firstJob: badge(1, 0),
      steadyHands: badge(1),
    },
  };
}
