import { CHIP_KINDS, JAR_IDS } from './config';
import type { ChipKind, JarId, Setup } from './config';
import { chipValue, isChipEnabled } from './game';
import { isCents } from './money';
import type { Cents } from './money';
import { SMALLEST_CHIP } from './progress';

/*
 * Couples mode: two people, one pile, taking turns on one device.
 *
 * It is cooperative. Nothing scores how much money went where, because points for dollars would
 * push people into a worse budget, or against each other. The score is how well the two of you
 * read each other: each player secretly picks two jars that matter to them, and puts two hearts
 * on the jars they think their partner picked. You win when the pile is at $0.00 and you both
 * sign it.
 *
 * The game has its own set of jars. The real budget only changes once it's won and saved.
 */

/** 0 is Partner A, 1 is Partner B. */
export type Seat = 0 | 1;

export const COUPLES_POOLS = ['household', 'bonus'] as const;
export type CouplesPool = (typeof COUPLES_POOLS)[number];

export const WISHES = 2;
export const CHIPS_PER_TURN = 3;
/** How many of your partner's chips you can move to another jar, per game. */
export const SWAPS = 2;
/** Rest would end the game in one move, so it waits until this much of the pile is left. */
export const REST_UNLOCK_PCT = 10;

export interface TableChip {
  id: number;
  jar: JarId;
  value: Cents;
  kind: ChipKind;
  /** Who placed it; null when it was placed together while making changes at the end. */
  by: Seat | null;
}

export type Move =
  { type: 'place'; id: number } | { type: 'swap'; id: number; from: JarId; to: JarId };

export type RecapItem =
  | { type: 'place'; jar: JarId; value: Cents }
  | { type: 'swap'; from: JarId; to: JarId; value: Cents };

/**
 * wish: `turn` is picking their secret jars. pass: hand the device to `turn`. play: `turn` is
 * placing chips. reveal: wishes are shown and both sign. adjust: changing things together, no
 * turns. won: both signed.
 */
export type Phase = 'wish' | 'pass' | 'play' | 'reveal' | 'adjust' | 'won';

export interface Match {
  version: 1;
  pool: CouplesPool;
  /** The pile when the game started. */
  total: Cents;
  phase: Phase;
  turn: Seat;
  wishes: [JarId[], JarId[]];
  hearts: [JarId[], JarId[]];
  swaps: [number, number];
  chips: TableChip[];
  nextId: number;
  /** What `turn` has done so far this turn, so it can be undone. */
  moves: Move[];
  /** What the last player did with chips. Their hearts stay secret until the reveal. */
  recap: RecapItem[];
  /** The pile is empty and the other player is having the final turn. */
  lastTurn: boolean;
  signed: [boolean, boolean];
}

export const other = (s: Seat): Seat => (s === 0 ? 1 : 0);

function withSeat<T>(pair: readonly [T, T], seat: Seat, value: T): [T, T] {
  return seat === 0 ? [value, pair[1]] : [pair[0], value];
}

export function newMatch(setup: Setup, pool: CouplesPool, first: Seat): Match {
  return {
    version: 1,
    pool,
    total: setup.amounts[pool],
    phase: 'wish',
    turn: first,
    wishes: [[], []],
    hearts: [[], []],
    swaps: [SWAPS, SWAPS],
    chips: [],
    nextId: 1,
    moves: [],
    recap: [],
    lastTurn: false,
    signed: [false, false],
  };
}

export const left = (m: Match): Cents => m.total - m.chips.reduce((s, c) => s + c.value, 0);

export function tableTotals(m: Match): Record<JarId, Cents> {
  const out = Object.fromEntries(JAR_IDS.map((j) => [j, 0])) as Record<JarId, Cents>;
  for (const c of m.chips) out[c.jar] += c.value;
  return out;
}

export const chipsLeft = (m: Match): number =>
  CHIPS_PER_TURN - m.moves.filter((x) => x.type === 'place').length;

/* ---------- Secret picks ---------- */

/** Lock in the current player's two secret jars and hand the device over. */
export function setWishes(m: Match, jars: readonly JarId[]): Match {
  if (m.phase !== 'wish' || new Set(jars).size !== WISHES) return m;
  return {
    ...m,
    wishes: withSeat(m.wishes, m.turn, [...jars]),
    phase: 'pass',
    turn: other(m.turn),
  };
}

/** The next player has the device: on to their picks, or their turn. */
export function takeOver(m: Match): Match {
  if (m.phase !== 'pass') return m;
  const picked = m.wishes[m.turn].length === WISHES;
  return {
    ...m,
    phase: picked ? 'play' : 'wish',
    moves: [],
  };
}

/* ---------- A turn ---------- */

/** Why a chip can't be used right now, or null when only its value matters. */
export function chipLock(m: Match, kind: ChipKind): string | null {
  if (m.phase === 'adjust') return null;
  if (m.phase !== 'play') return 'not your turn';
  if (chipsLeft(m) <= 0) return 'no chips left this turn';
  if (kind === 'rest') {
    const rem = left(m);
    if (rem >= SMALLEST_CHIP && rem * 100 > m.total * REST_UNLOCK_PCT) {
      return `unlocks when ${REST_UNLOCK_PCT}% of the pile is left`;
    }
  }
  return null;
}

export const canPlace = (m: Match, kind: ChipKind): boolean =>
  chipLock(m, kind) === null && isChipEnabled(kind, left(m));

export function place(m: Match, jar: JarId, kind: ChipKind): Match {
  if (!canPlace(m, kind)) return m;
  const id = m.nextId;
  const by = m.phase === 'play' ? m.turn : null;
  return {
    ...m,
    chips: [...m.chips, { id, jar, kind, value: chipValue(kind, left(m)), by }],
    nextId: id + 1,
    moves: m.phase === 'play' ? [...m.moves, { type: 'place', id }] : m.moves,
  };
}

/** The partner's chip a swap would take from this jar: the last one they put there. */
export function swappable(m: Match, jar: JarId): TableChip | null {
  if (m.phase !== 'play' || m.swaps[m.turn] <= 0) return null;
  return m.chips.filter((c) => c.jar === jar && c.by === other(m.turn)).at(-1) ?? null;
}

export function swap(m: Match, from: JarId, to: JarId): Match {
  const chip = swappable(m, from);
  if (!chip || from === to) return m;
  return {
    ...m,
    chips: m.chips.map((c) => (c.id === chip.id ? { ...c, jar: to } : c)),
    swaps: withSeat(m.swaps, m.turn, m.swaps[m.turn] - 1),
    moves: [...m.moves, { type: 'swap', id: chip.id, from, to }],
  };
}

export const canHeart = (m: Match, jar: JarId): boolean =>
  m.phase === 'play' && (m.hearts[m.turn].includes(jar) || m.hearts[m.turn].length < WISHES);

/** Put a heart on a jar you think your partner picked, or take it back. */
export function toggleHeart(m: Match, jar: JarId): Match {
  if (!canHeart(m, jar)) return m;
  const mine = m.hearts[m.turn];
  const next = mine.includes(jar) ? mine.filter((j) => j !== jar) : [...mine, jar];
  return { ...m, hearts: withSeat(m.hearts, m.turn, next) };
}

/** Undo the last chip or swap of this turn. Earlier turns stay as they were. */
export function undoMove(m: Match): Match {
  const last = m.moves.at(-1);
  if (m.phase !== 'play' || !last) return m;
  const moves = m.moves.slice(0, -1);
  if (last.type === 'place') return { ...m, moves, chips: m.chips.filter((c) => c.id !== last.id) };
  return {
    ...m,
    moves,
    chips: m.chips.map((c) => (c.id === last.id ? { ...c, jar: last.from } : c)),
    swaps: withSeat(m.swaps, m.turn, m.swaps[m.turn] + 1),
  };
}

/** Every turn places at least one chip, so the game always ends. */
export const canEndTurn = (m: Match): boolean =>
  m.phase === 'play' && (left(m) === 0 || chipsLeft(m) < CHIPS_PER_TURN);

export function endTurn(m: Match): Match {
  if (!canEndTurn(m)) return m;
  const recap: RecapItem[] = m.moves.flatMap((x): RecapItem[] => {
    const chip = m.chips.find((c) => c.id === x.id);
    if (!chip) return [];
    return x.type === 'place'
      ? [{ type: 'place', jar: chip.jar, value: chip.value }]
      : [{ type: 'swap', from: x.from, to: x.to, value: chip.value }];
  });
  const next = { ...m, recap, moves: [] };
  if (m.lastTurn) return { ...next, phase: 'reveal' };
  // Whoever empties the pile doesn't get the last word: their partner has one more turn.
  return { ...next, phase: 'pass', turn: other(m.turn), lastTurn: left(m) === 0 };
}

/** Whose hearts show on a jar: only your own during a turn, everyone's after the reveal. */
export function visibleHearts(m: Match, jar: JarId): Seat[] {
  const seats: Seat[] = m.phase === 'play' ? [m.turn] : m.phase === 'adjust' ? [0, 1] : [];
  return seats.filter((s) => m.hearts[s].includes(jar));
}

/* ---------- The ending ---------- */

export interface SeatResult {
  /** This player's picks, and whether their partner's heart landed on each. */
  wishes: { jar: JarId; found: boolean }[];
}

export function results(m: Match): { seats: [SeatResult, SeatResult]; found: number; of: number } {
  const seat = (s: Seat): SeatResult => ({
    wishes: m.wishes[s].map((jar) => ({ jar, found: m.hearts[other(s)].includes(jar) })),
  });
  const seats: [SeatResult, SeatResult] = [seat(0), seat(1)];
  const all = seats.flatMap((s) => s.wishes);
  return { seats, found: all.filter((w) => w.found).length, of: all.length };
}

export function sign(m: Match, seat: Seat): Match {
  if (m.phase !== 'reveal' || left(m) !== 0) return m;
  const signed = withSeat(m.signed, seat, !m.signed[seat]);
  return { ...m, signed, phase: signed[0] && signed[1] ? 'won' : 'reveal' };
}

/** Now that the picks are out, change the jars together. Both sign again afterwards. */
export const adjust = (m: Match): Match =>
  m.phase === 'reveal' ? { ...m, phase: 'adjust', signed: [false, false] } : m;

export function takeBack(m: Match, jar: JarId): Match {
  const chip = m.phase === 'adjust' ? m.chips.filter((c) => c.jar === jar).at(-1) : undefined;
  return chip ? { ...m, chips: m.chips.filter((c) => c !== chip) } : m;
}

export const doneAdjusting = (m: Match): Match =>
  m.phase === 'adjust' && left(m) === 0 ? { ...m, phase: 'reveal' } : m;

/* ---------- Loading ---------- */

const PHASES: readonly Phase[] = ['wish', 'pass', 'play', 'reveal', 'adjust', 'won'];
const isJar = (x: unknown): x is JarId => JAR_IDS.includes(x as JarId);
const isSeat = (x: unknown): x is Seat => x === 0 || x === 1;
const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object';
const isPair = (x: unknown, ok: (v: unknown) => boolean) =>
  Array.isArray(x) && x.length === 2 && x.every(ok);
const isPicks = (x: unknown): x is JarId[] =>
  Array.isArray(x) && x.length <= WISHES && x.every(isJar) && new Set(x).size === x.length;

function isTableChip(x: unknown): x is TableChip {
  return (
    isObject(x) &&
    Number.isSafeInteger(x.id) &&
    isJar(x.jar) &&
    isCents(x.value) &&
    x.value > 0 &&
    CHIP_KINDS.includes(x.kind as ChipKind) &&
    (x.by === null || isSeat(x.by))
  );
}

const isMove = (x: unknown): boolean =>
  isObject(x) &&
  Number.isSafeInteger(x.id) &&
  (x.type === 'place' || (x.type === 'swap' && isJar(x.from) && isJar(x.to)));

const isRecap = (x: unknown): boolean =>
  isObject(x) &&
  ((x.type === 'place' && isJar(x.jar) && isCents(x.value)) ||
    (x.type === 'swap' && isJar(x.from) && isJar(x.to) && isCents(x.value)));

/** A saved game, or null when there isn't one or it doesn't add up. */
export function parseMatch(x: unknown): Match | null {
  if (!isObject(x)) return null;
  // Games saved before hearts were kept secret listed them in the recap.
  const recap = Array.isArray(x.recap)
    ? x.recap.filter((r) => !(isObject(r) && r.type === 'heart'))
    : x.recap;
  const m = { ...x, recap } as unknown as Match;
  const ok =
    m.version === 1 &&
    COUPLES_POOLS.includes(m.pool) &&
    isCents(m.total) &&
    m.total > 0 &&
    PHASES.includes(m.phase) &&
    isSeat(m.turn) &&
    isPair(m.wishes, isPicks) &&
    isPair(m.hearts, isPicks) &&
    isPair(m.swaps, (n) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= SWAPS) &&
    isPair(m.signed, (b) => typeof b === 'boolean') &&
    Array.isArray(m.chips) &&
    m.chips.every(isTableChip) &&
    Number.isSafeInteger(m.nextId) &&
    m.chips.every((c) => c.id < m.nextId) &&
    Array.isArray(m.moves) &&
    m.moves.every(isMove) &&
    Array.isArray(m.recap) &&
    m.recap.every(isRecap) &&
    typeof m.lastTurn === 'boolean' &&
    left(m) >= 0;
  return ok ? m : null;
}
