import type { GoblinMood } from '../art/goblinShapes';
import { JARS } from './config';
import type { ChipKind, JarId } from './config';
import type { PoolSummary } from './game';
import { formatCents } from './money';
import { NUDGE_IDLE_MS, SLEEP_IDLE_MS, SMALLEST_CHIP } from './progress';

export type BubbleStyle = 'normal' | 'shout' | 'whisper' | 'thought';

export type Trigger =
  | 'asleep'
  | 'nudge'
  | 'victory'
  | 'tears'
  | 'overBudget'
  | 'proud'
  | 'cheering'
  | 'firstJob'
  | 'smug'
  | 'scandalized'
  | 'facepalm'
  | 'impressed'
  | 'hungry'
  | 'lastChip'
  | 'debtNoSavings'
  | 'housingHeavy'
  | 'neutral';

export interface DropEvent {
  /** Increments with every drop, so a repeat trigger still earns a fresh line. */
  id: number;
  jar: JarId;
  kind: ChipKind;
  /** This drop took the jar from under its soft target to at or over it. */
  crossedTarget: boolean;
  /** This was the first chip in the pool. */
  first: boolean;
}

export interface ReactionInput {
  summary: PoolSummary;
  idleMs: number;
  /** The nudge is showing (see shouldNudge). */
  nudging: boolean;
  /** The latest drop in this pool, or null after undo, dump or a pool switch. */
  lastDrop: DropEvent | null;
  /** The jar the goblin last suggested, if any. Feeding it earns a smug face. */
  advice: JarId | null;
  /** This pool's overspend comes from Household mirroring. */
  fromMirroring: boolean;
  /** The last chip placed in this pool was the Rest chip. */
  finishedWithRest: boolean;
}

export interface Reaction {
  trigger: Trigger;
  mood: GoblinMood;
  bubble: BubbleStyle;
  line: string;
  /** Which of the trigger's lines this is; null for the mirroring line, which isn't in the list. */
  pick: number | null;
  /** Drop id this reaction answered; a new drop re-rolls the line. */
  eventId: number | null;
  /** A jar the line suggests feeding next. */
  advice: JarId | null;
  /** Whose line this is, so switching character earns a fresh one. */
  voice: string;
}

export interface LineCtx {
  left: string;
  over: string;
  jar: string;
  /** Lowercase noun for "a ___ budget". */
  noun: string;
}

const NOUNS: Record<JarId, string> = {
  housing: 'housing',
  groceries: 'grocery',
  cars: 'car and gas',
  bills: 'bills',
  debt: 'debt-smashing',
  savings: 'savings',
  fun: 'fun money',
  cats: 'cat tax',
};

export type VoiceLines = Record<Trigger, readonly ((c: LineCtx) => string)[]>;

/** A character's lines. Moods, bubbles and advice are the same for everyone (see TRIGGERS). */
export interface Voice {
  id: string;
  lines: VoiceLines;
}

interface TriggerDef {
  mood: GoblinMood;
  bubble: BubbleStyle;
  /** 2 to 4 lines; one is picked at random, never the one just shown. */
  lines: readonly ((c: LineCtx) => string)[];
  advice?: JarId;
}

/** Moods, triggers and the goblin's lines from kit row 04; bubble styles from the same row. */
export const TRIGGERS: Record<Trigger, TriggerDef> = {
  asleep: {
    mood: 'asleep',
    bubble: 'thought',
    lines: [
      () => 'I wonder what a 20% savings rate tastes like.',
      () => 'Zzz. Dreaming of jars. Full ones.',
      () => 'Zzz. Compound interest. Zzz.',
    ],
  },
  nudge: {
    mood: 'suspicious',
    bubble: 'whisper',
    lines: [
      (c) => `psst. ${c.left} is just loitering. Rent-free. Unlike you.`,
      (c) => `psst. ${c.left} still needs a job.`,
      () => 'psst. those chips are not going to sort themselves.',
    ],
  },
  victory: {
    mood: 'victory',
    bubble: 'shout',
    lines: [
      () => 'Cents perfect. Every last penny employed.',
      () => 'Down to the cent. Goblin approved.',
      () => 'Zero point zero zero. Chef’s kiss.',
    ],
  },
  tears: {
    mood: 'tears',
    bubble: 'normal',
    lines: [
      () => 'Every dollar has a job. I am not crying, you are crying.',
      () => 'Every dollar has a job. Beautiful. Sniff.',
    ],
  },
  overBudget: {
    mood: 'scandalized',
    bubble: 'normal',
    lines: [
      (c) => `This pile is ${c.over} over. That money does not exist yet. Take a chip back.`,
      (c) => `${c.over} past the edge of the felt. Undo one and we are square.`,
    ],
  },
  proud: {
    mood: 'proud',
    bubble: 'normal',
    lines: [
      () => 'Debt smash jar filled. So proud I could eat a receipt.',
      () => 'Debt smash is full. Look at you go.',
    ],
  },
  cheering: {
    mood: 'cheering',
    bubble: 'shout',
    lines: [
      (c) => `${c.jar} is full!`,
      (c) => `That is ${c.jar} handled. Next!`,
      (c) => `${c.jar}: fed. Magnificent.`,
    ],
  },
  firstJob: {
    mood: 'impressed',
    bubble: 'normal',
    lines: [
      (c) => `Ooh, a ${c.noun} budget. ${c.left} to go.`,
      (c) => `First dollar employed. ${c.left} to go.`,
    ],
  },
  smug: {
    mood: 'smug',
    bubble: 'normal',
    lines: [
      () => 'See? I know things.',
      () => 'Told you. Goblin wisdom.',
      () => 'Smart move. I will take full credit.',
    ],
  },
  scandalized: {
    mood: 'scandalized',
    bubble: 'shout',
    lines: [
      () => 'The cats out-ate you. Bold.',
      () => 'Cat tax beats groceries. The cats run this house now.',
    ],
  },
  facepalm: {
    mood: 'facepalm',
    bubble: 'normal',
    lines: [
      () => 'Over 30% to fun money. I respect the chaos.',
      () => 'That is a lot of fun money. Fun goblin cheers, budget goblin facepalms.',
    ],
  },
  impressed: {
    mood: 'impressed',
    bubble: 'normal',
    lines: [
      () => 'Savings hit 20%. Ooh.',
      () => '20% to savings. Fancy.',
      () => 'Savings at 20%. Future you says thanks.',
    ],
  },
  hungry: {
    mood: 'hungry',
    bubble: 'normal',
    lines: [
      () => 'Gimme jobs for these dollars. They are just lying around on the felt.',
      () => 'Feed the jars. Feed meee.',
      (c) => `${c.left} and not a single job yet. Let’s go.`,
    ],
  },
  lastChip: {
    mood: 'neutral',
    bubble: 'whisper',
    lines: [
      () => 'psst. the gold chip grabs the leftovers.',
      (c) => `psst. only ${c.left} left. The Rest chip finishes it.`,
    ],
  },
  debtNoSavings: {
    mood: 'neutral',
    bubble: 'normal',
    advice: 'savings',
    lines: [
      () => 'Smashing debt, love it. Toss a chip in savings for the next surprise bill?',
      () => 'Savings is looking lonely over there.',
    ],
  },
  housingHeavy: {
    mood: 'neutral',
    bubble: 'normal',
    lines: [
      () => 'Housing is eating over a third of the pile. House-poor goblin noises.',
      () => 'Big housing jar. The goblin also likes a roof.',
    ],
  },
  neutral: {
    mood: 'neutral',
    bubble: 'normal',
    lines: [
      (c) => `${c.left} is still unemployed. Put it to work.`,
      (c) => `Nice. ${c.left} to go.`,
      (c) => `Keep feeding. ${c.left} left.`,
    ],
  },
};

export const GOBLIN_LINES = Object.fromEntries(
  Object.entries(TRIGGERS).map(([trigger, def]) => [trigger, def.lines]),
) as VoiceLines;

const GOBLIN_VOICE: Voice = { id: 'goblin', lines: GOBLIN_LINES };

/** Which trigger applies, in priority order. Pure; uses integer math for thresholds. */
export function chooseTrigger(input: ReactionInput): Trigger {
  const { summary: s, idleMs, nudging, lastDrop, advice, finishedWithRest } = input;
  const { total, allocated, remaining: rem, jars: t } = s;

  if (idleMs >= SLEEP_IDLE_MS) return 'asleep';
  if (nudging && rem > 0 && idleMs >= NUDGE_IDLE_MS) return 'nudge';
  if (rem === 0 && allocated > 0) return finishedWithRest ? 'victory' : 'tears';
  if (rem < 0) return 'overBudget';
  if (lastDrop?.crossedTarget) return lastDrop.jar === 'debt' ? 'proud' : 'cheering';
  if (lastDrop && advice && lastDrop.jar === advice) return 'smug';
  if (allocated === 0) return 'hungry';
  if (lastDrop?.first) return 'firstJob';
  if (t.cats > t.groceries) return 'scandalized';
  if (t.fun * 10 > total * 3) return 'facepalm';
  if (t.savings * 5 >= total) return 'impressed';
  if (rem < SMALLEST_CHIP) return 'lastChip';
  if (t.debt > 0 && t.savings === 0) return 'debtNoSavings';
  if (t.housing * 20 > total * 7) return 'housingHeavy';
  return 'neutral';
}

/**
 * The advice still standing when a new chip drops. It is used up once a drop has followed it, not
 * while that drop is still being reacted to, or the smug face would be replaced before it shows.
 */
export function standingAdvice(advice: JarId | null, lastDrop: DropEvent | null): JarId | null {
  return lastDrop && lastDrop.jar === advice ? null : advice;
}

/**
 * Map game state to what the character shows. Keeps the previous line while the trigger, drop
 * and character are unchanged, with its amounts brought up to date (a tab switch, an undo or a
 * synced change can move them); otherwise picks a random line for the trigger, never the one just shown.
 */
export function react(
  input: ReactionInput,
  prev: Reaction | null,
  rng: () => number = Math.random,
  voice: Voice = GOBLIN_VOICE,
): Reaction {
  const trigger = chooseTrigger(input);
  const eventId = input.lastDrop?.id ?? null;
  const def = TRIGGERS[trigger];
  const { summary: s, lastDrop } = input;
  const ctx: LineCtx = {
    left: formatCents(Math.max(0, s.remaining)),
    over: formatCents(Math.max(0, -s.remaining)),
    jar: JARS.find((j) => j.id === lastDrop?.jar)?.name ?? 'That jar',
    noun: lastDrop ? NOUNS[lastDrop.jar] : 'new',
  };
  const mirrored = trigger === 'overBudget' && input.fromMirroring;
  const lines = mirrored
    ? [
        `Household chips pushed this tab ${ctx.over} into the red. Somebody is covering more than half.`,
      ]
    : voice.lines[trigger].map((l) => l(ctx));

  if (
    prev &&
    prev.trigger === trigger &&
    prev.eventId === eventId &&
    prev.voice === voice.id &&
    (prev.pick === null) === mirrored
  ) {
    const line = lines[prev.pick ?? 0]!;
    return line === prev.line ? prev : { ...prev, line };
  }

  const fresh = lines.filter((l) => l !== prev?.line);
  const pool = fresh.length > 0 ? fresh : lines;
  const line = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]!;
  return {
    trigger,
    mood: def.mood,
    bubble: def.bubble,
    line,
    pick: mirrored ? null : lines.indexOf(line),
    eventId,
    advice: mirrored ? null : (def.advice ?? null),
    voice: voice.id,
  };
}
