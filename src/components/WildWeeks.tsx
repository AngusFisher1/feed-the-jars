import { useEffect, useRef, useState } from 'react';
import { playClink, playUndo, playWin } from '../audio';
import { JarPicture } from '../art/JarPicture';
import type { GoblinMood } from '../art/goblinShapes';
import type { Update } from '../hooks/useSavedState';
import { usePhone, useReducedMotion } from '../hooks/useReducedMotion';
import { JARS, poolLabel } from '../logic/config';
import type { JarDef, JarId, PoolId } from '../logic/config';
import { jarChips, summarize } from '../logic/game';
import type { ChipEntry } from '../logic/game';
import { formatCentsShort } from '../logic/money';
import { pileUp } from '../logic/pile';
import type { Piece } from '../logic/pile';
import { jarStage, jarTarget } from '../logic/progress';
import type { SavedData } from '../logic/storage';
import {
  BEND,
  DAYS,
  bank,
  canBorrow,
  cover,
  cueOf,
  lessonOf,
  newSeed,
  pass,
  pay,
  resultOf,
  startWeeks,
} from '../logic/wildWeeks';
import type { LogEntry, WildCue, WildWeeks as Weeks } from '../logic/wildWeeks';
import { useTheme } from '../themes/useTheme';
import { WILD_LINES } from '../themes/wildLines';
import { ClayChip } from './ClayChip';
import { Confetti } from './Confetti';
import { Goblin, GoblinPanel } from './Goblin';
import { JarGlass } from './Jar';

const jarName = (id: JarId) => JARS.find((j) => j.id === id)!.name;

/** On a phone, only the first row shows without scrolling, so the jars with the most to spare lead. */
const PHONE_ORDER: readonly JarId[] = [
  'savings',
  'fun',
  'groceries',
  'cars',
  'debt',
  'cats',
  'housing',
  'bills',
];
const PHONE_JARS = PHONE_ORDER.map((id) => JARS.find((j) => j.id === id)!);

const MOODS: Record<WildCue, GoblinMood> = {
  start: 'smug',
  paid: 'neutral',
  savings: 'impressed',
  borrowed: 'facepalm',
  treat: 'cheering',
  skipped: 'neutral',
  left: 'suspicious',
  bite: 'scandalized',
  banked: 'hungry',
};

const KICKERS = {
  bill: 'Has to be paid',
  bite: 'It came back',
  risk: 'Your call',
  treat: 'A nice extra',
  windfall: 'Money in',
} as const;

interface Props {
  data: SavedData;
  update: Update;
  onExit: () => void;
}

/** Two wild weeks: takes over the screen, and plays with a copy of the finished jars. */
export function WildWeeks({ data, update, onExit }: Props) {
  const { setup, game, activePool: pool, wild: last } = data;
  const summary = summarize(game, setup, pool);
  const [weeks, setWeeks] = useState<Weeks | null>(null);

  const start = (seed: number) => setWeeks(startWeeks(seed, summary.jars, summary.total));

  function move(next: Weeks) {
    if (!weeks || next === weeks) return;
    setWeeks(next);
    const { chips } = resultOf(next);
    const over = next.cards.length === 0;
    if (data.sound) {
      if (over && chips === 3) playWin();
      else if (next.log[next.log.length - 1]!.move === 'paid') playClink();
      else playUndo();
    }
    if (over) {
      update((d) => ({
        ...d,
        wild: {
          seed: next.seed,
          best: Math.max(chips, d.wild?.seed === next.seed ? d.wild.best : 0),
        },
      }));
    }
  }

  if (!weeks) {
    return <Intro last={last} pool={poolLabel(setup, pool)} onStart={start} onExit={onExit} />;
  }
  if (weeks.cards.length === 0) {
    return (
      <Ending
        weeks={weeks}
        onSame={() => start(weeks.seed)}
        onNew={() => start(newSeed())}
        onExit={onExit}
      />
    );
  }
  return (
    <Day
      key={`${weeks.seed}-${weeks.log.length}`}
      weeks={weeks}
      data={data}
      pool={pool}
      total={summary.total}
      onMove={move}
      onExit={onExit}
    />
  );
}

/** Each screen's title takes focus, so screen readers and keyboards start at the top. */
function useFocusFirst<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return ref;
}

function Intro({
  last,
  pool,
  onStart,
  onExit,
}: {
  last: SavedData['wild'];
  pool: string;
  onStart: (seed: number) => void;
  onExit: () => void;
}) {
  const title = useFocusFirst<HTMLHeadingElement>();
  return (
    <main className="setup">
      <div className="setup-card couples-card">
        <Goblin mood="smug" size={112} decorative className="wild-host" />
        <h1 ref={title} tabIndex={-1} className="title couples-title">
          Two wild weeks
        </h1>
        <p className="lede couples-goal">
          Your {pool} budget looks great on paper. Now see if it survives 14 days of flat tires, vet
          trips and concert tickets.
        </p>
        <ol className="rules">
          <li>
            <b>Something happens.</b> Pick which jars pay for it.
          </li>
          <li>
            <b>Not all of it can move.</b> Rent and bills are spoken for. Savings and Fun money can
            go anywhere, and the other jars can spare a little.
          </li>
          <li>
            <b>Win three gold chips:</b> put nothing on a credit card, keep half your Savings, and
            say yes to something nice.
          </li>
        </ol>
        <p className="note">
          This is a practice run. Your real jars don’t change, and the surprises are sized to your
          pay.
        </p>
        <div className="setup-actions">
          <button
            type="button"
            className="btn btn-primary btn-big"
            onClick={() => onStart(newSeed())}
          >
            {last ? 'New two weeks' : 'Start day 1'}
          </button>
          {last && (
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => onStart(last.seed)}
              aria-label={`Same two weeks as last time. Your best is ${last.best} of 3 gold chips.`}
            >
              Same as last time
              <small className="wild-best">Best: {last.best} of 3 chips</small>
            </button>
          )}
          <button type="button" className="btn btn-quiet" onClick={onExit}>
            Back to my jars
          </button>
        </div>
      </div>
    </main>
  );
}

/** Fourteen days, with a chip on today. Days already dealt with are filled in. */
function Track({ day, log }: { day: number; log: readonly LogEntry[] }) {
  const done = new Map(log.map((e) => [e.card.day, e.move]));
  return (
    <ol className="wild-track" aria-hidden="true">
      {Array.from({ length: DAYS }, (_, i) => i + 1).map((d) => (
        <li key={d} data-past={d < day || undefined} data-move={done.get(d)}>
          {d === day ? (
            <svg viewBox="-19 -15 38 32">
              <ClayChip color="var(--chip-rest)" />
            </svg>
          ) : (
            <span className="wild-dot" />
          )}
          {d}
        </li>
      ))}
    </ol>
  );
}

function Day({
  weeks,
  data,
  pool,
  total,
  onMove,
  onExit,
}: {
  weeks: Weeks;
  data: SavedData;
  pool: PoolId;
  total: number;
  onMove: (w: Weeks) => void;
  onExit: () => void;
}) {
  const theme = useTheme();
  const phone = usePhone();
  const title = useFocusFirst<HTMLHeadingElement>();
  const [picked, setPicked] = useState<JarId[]>([]);
  const card = weeks.cards[0]!;
  const incoming = card.kind === 'windfall';
  const { parts, short } = cover(weeks, picked);
  const stuck = canBorrow(weeks);
  const cue = cueOf(weeks);
  const money = formatCentsShort(card.amount);

  function toggle(jar: JarId) {
    if (picked.includes(jar)) setPicked(picked.filter((j) => j !== jar));
    else if (incoming) setPicked([jar]);
    else if (short > 0) setPicked([...picked, jar]);
  }

  return (
    <main className="game wild">
      <header className="topbar couples-top">
        <p className="title wild-title">Two wild weeks</p>
        <button type="button" className="btn btn-quiet" onClick={onExit}>
          Leave
        </button>
      </header>

      <Track day={card.day} log={weeks.log} />

      <div className="wild-top">
        <section className="wild-card" data-kind={card.kind} aria-labelledby="wild-card-title">
          <JarPicture jar={card.jar} size={84} />
          <div className="wild-words">
            <p className="results-eyebrow">
              Day {card.day} · {KICKERS[card.kind]}
            </p>
            <h1 id="wild-card-title" ref={title} tabIndex={-1} className="wild-event">
              {card.title}
            </h1>
            <p>{card.text}</p>
            {card.later && (
              <p className="wild-odds">
                Leave it, and there’s a 1 in 2 chance it costs{' '}
                {formatCentsShort(card.later.card.amount)} later.
              </p>
            )}
          </div>
          <p className="wild-price">
            {incoming && '+'}
            {money}
          </p>
        </section>
        <GoblinPanel mood={MOODS[cue]} bubble="normal" text={WILD_LINES[theme.id][cue]} />
      </div>

      <div className="jars wild-jars" role="group" aria-label="Jars">
        {(phone ? PHONE_JARS : JARS).map((jar) => {
          const on = picked.includes(jar.id);
          return (
            <WildJar
              key={jar.id}
              jar={jar}
              weeks={weeks}
              chips={jarChips(data.game, pool, jar.id)}
              total={total}
              gives={incoming ? 0 : (parts[jar.id] ?? 0)}
              gets={incoming && on ? card.amount : 0}
              on={on}
              incoming={incoming}
              open={on || (incoming ? BEND[jar.id] > 0 : short > 0 && weeks.spare[jar.id] > 0)}
              onToggle={() => toggle(jar.id)}
            />
          );
        })}
      </div>

      <div className="wild-bar">
        <p className="wild-status" aria-live="polite">
          {incoming
            ? picked[0]
              ? `${money} goes in ${jarName(picked[0])}`
              : `Pick a jar for ${money}`
            : short === 0
              ? `${money} covered`
              : stuck
                ? `Your jars can’t cover all of ${money}`
                : `${formatCentsShort(short)} still to cover`}
        </p>
        <div className="wild-moves">
          {incoming ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!picked[0]}
              onClick={() => picked[0] && onMove(bank(weeks, picked[0]))}
            >
              Put it in
            </button>
          ) : stuck ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onMove(pay(weeks, picked))}
            >
              Put {formatCentsShort(short)} on a credit card
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={short > 0}
              onClick={() => onMove(pay(weeks, picked))}
            >
              Pay {money}
            </button>
          )}
          {(card.kind === 'risk' || card.kind === 'treat') && (
            <button type="button" className="btn btn-ghost" onClick={() => onMove(pass(weeks))}>
              {card.kind === 'risk' ? 'Leave it' : 'Skip it'}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function WildJar({
  jar,
  weeks,
  chips,
  total,
  gives,
  gets,
  on,
  incoming,
  open,
  onToggle,
}: {
  jar: JarDef;
  weeks: Weeks;
  chips: ChipEntry[];
  total: number;
  gives: number;
  gets: number;
  on: boolean;
  incoming: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const planned = chips.reduce((s, c) => s + c.value, 0);
  const spare = weeks.spare[jar.id] - gives + gets;
  const inside = planned - weeks.start[jar.id] + spare;
  const target = jarTarget(jar.id, total);
  const extra = inside - planned;
  // Money that arrived mid-game sits on top as one more chip.
  const all: ChipEntry[] =
    extra > 0
      ? [
          ...chips,
          { id: Number.MAX_SAFE_INTEGER, jar: jar.id, value: extra, kind: '100', source: 'direct' },
        ]
      : chips;
  const pile = pileUp(all, target, jarStage(planned + Math.max(0, extra), target) === 'overflow');
  const left = extra > 0 || planned <= 0 ? 1 : inside / planned;
  const pieces: Piece<ChipEntry>[] =
    inside <= 0 ? [] : pile.pieces.slice(0, Math.max(1, Math.ceil(pile.pieces.length * left)));
  const fixed = BEND[jar.id] === 0;
  const verb = incoming ? 'Put here' : 'Use';
  return (
    <section
      className="jar"
      data-jar={jar.id}
      data-fixed={fixed || undefined}
      data-picked={on || undefined}
      aria-label={
        fixed ? `${jar.name}: spoken for` : `${jar.name}: ${formatCentsShort(spare)} can move`
      }
    >
      <header className="jar-head">
        <h2 className="jar-name">{jar.name}</h2>
        <div className="jar-amount">{fixed ? '\u00a0' : formatCentsShort(spare)}</div>
        <div className="jar-pct">
          {gives > 0
            ? `gives ${formatCentsShort(gives)}`
            : gets > 0
              ? `gets ${formatCentsShort(gets)}`
              : fixed
                ? 'spoken for'
                : 'can move'}
        </div>
      </header>
      <div
        className="jar-tap"
        data-can-add={open || undefined}
        onClick={open ? onToggle : undefined}
      >
        <JarGlass
          jar={jar}
          stage={jarStage(inside, target)}
          pieces={pieces}
          look={(c) => ({ fresh: !reducedMotion && gets > 0 && c.id === Number.MAX_SAFE_INTEGER })}
          glow={on}
        />
      </div>
      <button
        type="button"
        className="jar-add wild-use"
        style={{ background: jar.color }}
        aria-pressed={on}
        disabled={!open}
        onClick={onToggle}
        aria-label={`${verb}: ${jar.name}`}
      >
        {on ? 'Undo' : verb}
      </button>
    </section>
  );
}

function story({ card, move, parts, owed }: LogEntry): string {
  const from = JARS.filter((j) => parts[j.id]).map((j) => j.name);
  const list =
    from.length > 1 ? `${from.slice(0, -1).join(', ')} and ${from[from.length - 1]}` : from[0];
  switch (move) {
    case 'paid':
      return `from ${list}`;
    case 'borrowed':
      return owed === card.amount ? 'all on a card' : `${formatCentsShort(owed)} of it on a card`;
    case 'banked':
      return `into ${list}`;
    case 'skipped':
      return 'skipped';
    case 'left':
      return card.later?.bites ? 'left it, and it came back' : 'left it, and got away with it';
  }
}

function Ending({
  weeks,
  onSame,
  onNew,
  onExit,
}: {
  weeks: Weeks;
  onSame: () => void;
  onNew: () => void;
  onExit: () => void;
}) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const title = useFocusFirst<HTMLHeadingElement>();
  const r = resultOf(weeks);
  const how = r.chips === 3 ? 'great' : r.chips > 0 ? 'okay' : 'rough';
  const mood: GoblinMood = r.chips === 3 ? 'victory' : r.chips > 0 ? 'proud' : 'facepalm';
  const goals = [
    {
      won: r.noDebt,
      name: 'Nothing on a credit card',
      note: r.noDebt ? '' : `${formatCentsShort(r.owed)} owed`,
    },
    {
      won: r.savingsKept,
      name: 'Kept half your Savings',
      note: r.savingsPct === null ? 'jar was empty' : `${r.savingsPct}% left`,
    },
    { won: r.hadFun, name: 'Said yes to something nice', note: '' },
  ];
  return (
    <main className="game wild-end">
      <div className="celebration-grid">
        <div className="victory-stage">
          {r.chips === 3 && <Confetti still={reducedMotion} />}
          <Goblin mood={mood} size={180} className="victory-goblin" />
          <div className="victory-label">Gold chips won</div>
          <div className="victory-number">{r.chips} of 3</div>
          <div className="victory-line wild-line">{WILD_LINES[theme.id][how]}</div>
        </div>
        <section className="results-card" aria-labelledby="wild-end-title">
          <div className="results-eyebrow">Two wild weeks</div>
          <h1
            id="wild-end-title"
            ref={title}
            tabIndex={-1}
            className="results-headline couples-title"
          >
            They cost {formatCentsShort(r.spent)}
          </h1>
          <p className="results-reason">{lessonOf(r, formatCentsShort)}</p>
          <ul className="results-stats wild-goals">
            {goals.map((g) => (
              <li key={g.name} data-won={g.won || undefined}>
                <svg viewBox="-19 -15 38 32" aria-hidden="true">
                  <ClayChip color="var(--chip-rest)" />
                </svg>
                <span className="results-label">
                  <span className="visually-hidden">{g.won ? 'Won: ' : 'Missed: '}</span>
                  {g.name}
                </span>
                <span className="results-note">{g.note}</span>
              </li>
            ))}
          </ul>
          <details className="wild-log">
            <summary>What happened</summary>
            <ol>
              {weeks.log.map((e) => (
                <li key={e.card.id}>
                  <span>Day {e.card.day}</span>
                  <span>
                    <b>{e.card.title}</b>
                    <small>
                      {e.move !== 'left' && e.move !== 'skipped'
                        ? `${formatCentsShort(e.card.amount)}, `
                        : ''}
                      {story(e)}
                    </small>
                  </span>
                </li>
              ))}
            </ol>
          </details>
          <div className="results-actions">
            <button type="button" className="btn-card btn-card-solid" onClick={onExit}>
              Back to my jars
            </button>
            <button type="button" className="btn-card btn-card-outline" onClick={onSame}>
              Same two weeks again
            </button>
            <button type="button" className="btn-card btn-card-outline" onClick={onNew}>
              New two weeks
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
