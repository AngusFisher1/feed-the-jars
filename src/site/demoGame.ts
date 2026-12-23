import { JARS } from '../logic/config';
import type { ChipKind, JarId, Setup } from '../logic/config';
import { addChip, emptyGame, remaining, summarize, undoJar } from '../logic/game';
import type { GameState } from '../logic/game';
import { crossedTarget, jarTarget } from '../logic/progress';
import { react, standingAdvice } from '../logic/reactions';
import type { DropEvent, Reaction } from '../logic/reactions';

/* The page's small playable pile. It runs on the game's own rules and never saves anything. */

export const DEMO_TOTAL = 200_000;
export const DEMO_JARS = JARS.filter((j) =>
  (['housing', 'groceries', 'savings', 'cats'] as JarId[]).includes(j.id),
);
const POOL = 'bonus'; // the one pile that isn't split between partners

const SETUP: Setup = {
  partnerAName: 'Partner A',
  partnerBName: 'Partner B',
  amounts: { partnerA: 0, partnerB: 0, household: 0, bonus: DEMO_TOTAL },
};

export interface DemoState {
  game: GameState;
  lastDrop: DropEvent | null;
  advice: JarId | null;
  reaction: Reaction | null;
}

export type DemoAction =
  { type: 'place'; jar: JarId; kind: ChipKind } | { type: 'undo'; jar: JarId } | { type: 'reset' };

export const demoSummary = (s: DemoState) => summarize(s.game, SETUP, POOL);
export const demoChips = (s: DemoState, jar: JarId) =>
  s.game.pools[POOL].filter((c) => c.jar === jar);

function respond(s: DemoState, rng?: () => number): DemoState {
  const reaction = react(
    {
      summary: demoSummary(s),
      idleMs: 0,
      nudging: false,
      lastDrop: s.lastDrop,
      advice: s.advice,
      fromMirroring: false,
      finishedWithRest: s.game.pools[POOL].at(-1)?.kind === 'rest',
    },
    s.reaction,
    rng,
  );
  return { ...s, reaction, advice: reaction.advice ?? s.advice };
}

/** Partly fed, so the page opens on a game in progress. */
export function demoStart(): DemoState {
  let game = emptyGame();
  for (const [jar, kind] of [
    ['housing', '500'],
    ['groceries', '100'],
  ] as const) {
    game = addChip(game, SETUP, POOL, jar, kind);
  }
  return respond({ game, lastDrop: null, advice: null, reaction: null }, () => 0);
}

export function demoStep(s: DemoState, a: DemoAction): DemoState {
  if (a.type === 'reset') return demoStart();
  if (a.type === 'undo') {
    const game = undoJar(s.game, POOL, a.jar);
    return game === s.game ? s : respond({ ...s, game, lastDrop: null });
  }
  const game = addChip(s.game, SETUP, POOL, a.jar, a.kind);
  if (game === s.game) return s;
  const before = demoSummary(s).jars[a.jar];
  const after = summarize(game, SETUP, POOL).jars[a.jar];
  return respond({
    ...s,
    game,
    advice: standingAdvice(s.advice, s.lastDrop),
    lastDrop: {
      id: s.game.nextId,
      jar: a.jar,
      kind: a.kind,
      crossedTarget: crossedTarget(before, after, jarTarget(a.jar, DEMO_TOTAL)),
      first: s.game.pools[POOL].length === 0,
    },
  });
}

export const demoLeft = (s: DemoState) => remaining(s.game, SETUP, POOL);
