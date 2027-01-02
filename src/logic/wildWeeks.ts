import { JAR_IDS } from './config';
import type { JarId } from './config';
import type { Cents } from './money';

/**
 * Two wild weeks: a finished budget meets fourteen days of surprises. Everything is worked out
 * from the seed, so the same two weeks can be played again with different jars. It only ever
 * plays with a copy; the real budget never changes.
 */

/** How much of each jar could go to something else, as a whole percent. The rest is spoken for. */
export const BEND: Record<JarId, number> = {
  housing: 0,
  groceries: 20,
  cars: 30,
  bills: 0,
  debt: 30,
  savings: 100,
  fun: 100,
  cats: 40,
};

export const DAYS = 14;

/**
 * - bill: has to be paid.
 * - risk: pay a little now, or leave it and maybe pay a lot later.
 * - treat: nice, and optional.
 * - windfall: money in.
 * - bite: a risk that came back.
 */
export type CardKind = 'bill' | 'risk' | 'treat' | 'windfall' | 'bite';

export interface WildCard {
  id: string;
  kind: CardKind;
  day: number;
  /** Whose picture goes on it. */
  jar: JarId;
  title: string;
  text: string;
  amount: Cents;
  /** Risks only: what leaving it leads to. `bites` is already decided, and stays hidden. */
  later?: { card: WildCard; bites: boolean };
}

interface Blueprint {
  id: string;
  jar: JarId;
  title: string;
  text: string;
  /** Size in tenths of a percent of the pile, so it stings the same at any income. */
  size: number;
}

interface RiskBlueprint extends Blueprint {
  back: { title: string; text: string; size: number };
}

const BILLS: readonly Blueprint[] = [
  { id: 'tire', jar: 'cars', title: 'Flat tire', text: 'A nail. In the good tire.', size: 40 },
  {
    id: 'ticket',
    jar: 'cars',
    title: 'Parking ticket',
    text: 'The sign was behind a tree. The tree is not paying.',
    size: 20,
  },
  {
    id: 'vet',
    jar: 'cats',
    title: 'Trip to the vet',
    text: 'Someone ate a hair tie. Nobody is confessing.',
    size: 60,
  },
  {
    id: 'heater',
    jar: 'housing',
    title: 'The water heater quit',
    text: 'No notice, no goodbye, no hot water.',
    size: 80,
  },
  {
    id: 'renewal',
    jar: 'bills',
    title: 'Surprise renewal',
    text: 'The free trial from last year was not a free year.',
    size: 25,
  },
  {
    id: 'power',
    jar: 'bills',
    title: 'A huge power bill',
    text: 'Someone has been heating the whole street.',
    size: 45,
  },
  {
    id: 'phone',
    jar: 'bills',
    title: 'Cracked phone',
    text: 'It landed face down. It always lands face down.',
    size: 50,
  },
  {
    id: 'fridge',
    jar: 'groceries',
    title: 'The fridge died overnight',
    text: 'It took the groceries with it.',
    size: 65,
  },
  {
    id: 'guests',
    jar: 'groceries',
    title: 'Family is staying the week',
    text: 'Four guests. All of them like cheese.',
    size: 35,
  },
];

const RISKS: readonly RiskBlueprint[] = [
  {
    id: 'noise',
    jar: 'cars',
    title: 'The car is making a noise',
    text: 'It goes away when you turn the radio up.',
    size: 30,
    back: {
      title: 'The noise was the water pump',
      text: 'The radio could not fix it.',
      size: 95,
    },
  },
  {
    id: 'drip',
    jar: 'housing',
    title: 'A slow drip under the sink',
    text: 'There is a bowl under it. The bowl is handling it.',
    size: 25,
    back: { title: 'The bowl lost', text: 'The drip is now a floor problem.', size: 90 },
  },
  {
    id: 'tooth',
    jar: 'bills',
    title: 'A twinge in one tooth',
    text: 'Only when you chew. Or think about it.',
    size: 30,
    back: { title: 'The twinge is a root canal', text: 'It was not just the ice.', size: 100 },
  },
  {
    id: 'sneeze',
    jar: 'cats',
    title: 'The cat is sneezing',
    text: 'Could be dust. Could be drama.',
    size: 20,
    back: { title: 'It was not drama', text: 'The vet would like a word, on a Sunday.', size: 75 },
  },
];

const TREATS: readonly Blueprint[] = [
  {
    id: 'concert',
    jar: 'fun',
    title: 'Two concert tickets',
    text: 'The band you both loved before you met.',
    size: 35,
  },
  {
    id: 'cabin',
    jar: 'fun',
    title: 'A weekend away',
    text: 'Friends have a spare room.',
    size: 50,
  },
  { id: 'dinner', jar: 'fun', title: 'Dinner out', text: 'Nobody has to do the dishes.', size: 20 },
  {
    id: 'cattree',
    jar: 'cats',
    title: 'A ridiculous cat tree',
    text: 'Five floors. They will sleep in the box.',
    size: 25,
  },
];

const WINDFALLS: readonly Blueprint[] = [
  {
    id: 'refund',
    jar: 'savings',
    title: 'A refund arrived',
    text: 'From a form you forgot.',
    size: 40,
  },
  {
    id: 'bike',
    jar: 'savings',
    title: 'The old bike sold',
    text: 'Someone will love it.',
    size: 25,
  },
  {
    id: 'coat',
    jar: 'savings',
    title: 'Cash in a winter coat',
    text: 'Past you says hi.',
    size: 10,
  },
];

function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(list: readonly T[], rnd: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** To the nearest $5, and never free. */
export function priceOf(size: number, total: Cents): Cents {
  return Math.max(1, Math.round((total * size) / 1000 / 500)) * 500;
}

/** Six cards in day order: three bills, a risk early enough to come back, a treat and a wild one. */
export function dealCards(seed: number, total: Cents): WildCard[] {
  const rnd = random(seed);
  const bills = shuffled(BILLS, rnd);
  const treats = shuffled(TREATS, rnd);
  const extra = Math.floor(rnd() * 3);
  const make = (b: Blueprint, kind: CardKind): Omit<WildCard, 'day'> => ({
    id: b.id,
    kind,
    jar: b.jar,
    title: b.title,
    text: b.text,
    amount: priceOf(b.size, total),
  });
  const others = shuffled(
    [
      ...bills.slice(0, 3).map((b) => make(b, 'bill')),
      make(treats[0]!, 'treat'),
      extra === 0
        ? make(treats[1]!, 'treat')
        : extra === 1
          ? make(bills[3]!, 'bill')
          : make(shuffled(WINDFALLS, rnd)[0]!, 'windfall'),
    ],
    rnd,
  );
  const risk = shuffled(RISKS, rnd)[0]!;
  const riskAt = Math.floor(rnd() * 3);
  // The last day is always free, so a risk has somewhere to come back.
  const days = shuffled(
    Array.from({ length: DAYS - 1 }, (_, i) => i + 1),
    rnd,
  )
    .slice(0, 6)
    .sort((a, b) => a - b);
  const riskDay = days[riskAt]!;
  const free = Array.from({ length: DAYS }, (_, i) => i + 1).filter(
    (d) => d > riskDay && !days.includes(d),
  );
  const cards = [...others];
  cards.splice(riskAt, 0, {
    ...make(risk, 'risk'),
    later: {
      bites: rnd() < 0.5,
      card: {
        id: `${risk.id}-back`,
        kind: 'bite',
        jar: risk.jar,
        title: risk.back.title,
        text: risk.back.text,
        amount: priceOf(risk.back.size, total),
        day: free[Math.floor(rnd() * free.length)]!,
      },
    },
  });
  return cards.map((c, i) => ({ ...c, day: days[i]! }));
}

export type Move = 'paid' | 'borrowed' | 'left' | 'skipped' | 'banked';

export interface LogEntry {
  card: WildCard;
  move: Move;
  /** What each jar gave, or got. */
  parts: Partial<Record<JarId, Cents>>;
  /** What went on a credit card. */
  owed: Cents;
}

export interface WildWeeks {
  seed: number;
  /** Money that could move, at the start and now. */
  start: Record<JarId, Cents>;
  spare: Record<JarId, Cents>;
  /** Days still to come, today's first. */
  cards: WildCard[];
  log: LogEntry[];
}

export function startWeeks(seed: number, jars: Record<JarId, Cents>, total: Cents): WildWeeks {
  // Whole dollars, so nobody has to think about pennies in here.
  const spare = Object.fromEntries(
    JAR_IDS.map((j) => [j, Math.floor((jars[j] * BEND[j]) / 10_000) * 100]),
  ) as Record<JarId, Cents>;
  return { seed, start: spare, spare, cards: dealCards(seed, total), log: [] };
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export function spareTotal(w: WildWeeks): Cents {
  return JAR_IDS.reduce((s, j) => s + w.spare[j], 0);
}

/** Share today's cost between the picked jars, in the order they were picked. */
export function cover(w: WildWeeks, picked: readonly JarId[]) {
  let short = w.cards[0]?.amount ?? 0;
  const parts: Partial<Record<JarId, Cents>> = {};
  for (const j of picked) {
    const give = Math.min(w.spare[j], short);
    if (give > 0) parts[j] = give;
    short -= give;
  }
  return { parts, short };
}

/** Only what has to be paid can go on a credit card, and only once the jars can't cover it. */
export function canBorrow(w: WildWeeks): boolean {
  const card = w.cards[0];
  return !!card && (card.kind === 'bill' || card.kind === 'bite') && spareTotal(w) < card.amount;
}

/** Deal with today from these jars. Returns the same object when that isn't allowed. */
export function pay(w: WildWeeks, picked: readonly JarId[]): WildWeeks {
  const card = w.cards[0];
  if (!card || card.kind === 'windfall') return w;
  const { parts, short } = cover(w, picked);
  if (short > 0 && !canBorrow(w)) return w;
  const spare = { ...w.spare };
  for (const j of JAR_IDS) spare[j] -= parts[j] ?? 0;
  return {
    ...w,
    spare,
    cards: w.cards.slice(1),
    log: [...w.log, { card, move: short > 0 ? 'borrowed' : 'paid', parts, owed: short }],
  };
}

/** Skip a treat, or leave a risk alone and hope. */
export function pass(w: WildWeeks): WildWeeks {
  const card = w.cards[0];
  if (!card || (card.kind !== 'treat' && card.kind !== 'risk')) return w;
  const rest = w.cards.slice(1);
  const cards = card.later?.bites ? [...rest, card.later.card].sort((a, b) => a.day - b.day) : rest;
  const move = card.kind === 'treat' ? 'skipped' : 'left';
  return { ...w, cards, log: [...w.log, { card, move, parts: {}, owed: 0 }] };
}

export function bank(w: WildWeeks, jar: JarId): WildWeeks {
  const card = w.cards[0];
  if (card?.kind !== 'windfall' || BEND[jar] === 0) return w;
  return {
    ...w,
    spare: { ...w.spare, [jar]: w.spare[jar] + card.amount },
    cards: w.cards.slice(1),
    log: [...w.log, { card, move: 'banked', parts: { [jar]: card.amount }, owed: 0 }],
  };
}

export interface WildResult {
  /** The three gold chips: no new debt, at least half of Savings left, and one nice thing. */
  noDebt: boolean;
  savingsKept: boolean;
  hadFun: boolean;
  chips: number;
  owed: Cents;
  /** Everything the two weeks cost, borrowed or not. */
  spent: Cents;
  /** Whole percent of Savings still there. Null when there was none to begin with. */
  savingsPct: number | null;
}

export function resultOf(w: WildWeeks): WildResult {
  const owed = w.log.reduce((s, e) => s + e.owed, 0);
  const spent = w.log.reduce(
    (s, e) => s + (e.move === 'paid' || e.move === 'borrowed' ? e.card.amount : 0),
    0,
  );
  const had = w.start.savings;
  const noDebt = owed === 0;
  const savingsKept = had > 0 && w.spare.savings * 2 >= had;
  const hadFun = w.log.some((e) => e.card.kind === 'treat' && e.move === 'paid');
  return {
    noDebt,
    savingsKept,
    hadFun,
    chips: [noDebt, savingsKept, hadFun].filter(Boolean).length,
    owed,
    spent,
    savingsPct: had > 0 ? Math.floor((w.spare.savings * 100) / had) : null,
  };
}

/** One thing worth taking back to the real jars. */
export function lessonOf(r: WildResult, money: (c: Cents) => string): string {
  if (r.owed > 0) return `${money(r.owed)} more in Savings would have covered all of it.`;
  if (r.savingsPct === null)
    return 'You got by without Savings. Even one chip in there makes the next surprise easier.';
  if (!r.savingsKept)
    return 'Savings did its job. A little more in there would leave some for next time.';
  if (!r.hadFun) return 'The money held up. There was room for something nice, too.';
  return 'Surprises paid, savings standing, and you still had some fun.';
}

/** The last two weeks played, kept so they can be tried again with different jars. */
export interface LastWeeks {
  seed: number;
  /** Most gold chips won on these two weeks. */
  best: number;
}

export function parseLastWeeks(x: unknown): LastWeeks | null {
  if (!x || typeof x !== 'object') return null;
  const l = x as Partial<LastWeeks>;
  if (!Number.isSafeInteger(l.seed) || ![0, 1, 2, 3].includes(l.best as number)) return null;
  return { seed: l.seed as number, best: l.best as number };
}

/** What the character has to say about the last move. */
export type WildCue =
  'start' | 'paid' | 'savings' | 'borrowed' | 'treat' | 'skipped' | 'left' | 'bite' | 'banked';

export function cueOf(w: WildWeeks): WildCue {
  if (w.cards[0]?.kind === 'bite') return 'bite';
  const last = w.log[w.log.length - 1];
  if (!last) return 'start';
  if (last.move !== 'paid') return last.move;
  if (last.card.kind === 'treat') return 'treat';
  return last.parts.savings ? 'savings' : 'paid';
}
