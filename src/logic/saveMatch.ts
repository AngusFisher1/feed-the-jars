import { logChips, stamp } from './activity';
import { JAR_IDS } from './config';
import type { Match } from './couples';
import { canUndo, putChip, resetPool, undoJar } from './game';
import { mergePaydays } from './paydays';
import { settle } from './settle';
import type { SavedData } from './storage';
import { toDay } from './streaks';

/**
 * Put a won couples game into the real jars, replacing what was on that tab. It lands in
 * History as one "dumped" entry plus one per jar, so it can be undone, and counts as finishing
 * the payday. Returns null when the pool's amount changed since the game started: the split
 * would no longer come to $0.00.
 */
export function saveMatch(d: SavedData, m: Match, now: Date): SavedData | null {
  const { pool } = m;
  if (m.phase !== 'won' || d.setup.amounts[pool] !== m.total) return null;
  const by = d.sync?.userId ?? null;

  const cleared = resetPool(d.game, pool);
  let activity = logChips(d.activity, d.game, cleared, {
    ...stamp(by),
    kind: 'dump',
    pool,
    jar: null,
  });
  const game = m.chips.reduce((g, c) => putChip(g, pool, c.jar, c.kind, c.value), cleared);
  for (const jar of JAR_IDS) {
    let without = game;
    while (canUndo(without, pool, jar)) without = undoJar(without, pool, jar);
    const entry = stamp(by);
    // A moment later than the dump, so History lists them in the order they happened.
    activity = logChips(activity, without, game, {
      ...entry,
      at: entry.at + 1,
      kind: 'add',
      pool,
      jar,
    });
  }

  const { checkIns, badges, payday } = settle(d, game, pool, now, true);
  const anchor = d.paydayAnchor ?? toDay(now);
  return {
    ...d,
    game,
    activity,
    checkIns,
    badges,
    paydays: payday ? mergePaydays(d.paydays, [payday], anchor) : d.paydays,
    paydayAnchor: anchor,
    activePool: pool,
    couples: null,
  };
}
