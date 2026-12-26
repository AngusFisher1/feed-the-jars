import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { playWin } from '../audio';
import { buzz } from '../ios/app';
import type { Update } from '../hooks/useSavedState';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { JARS, poolLabel } from '../logic/config';
import type { JarId } from '../logic/config';
import {
  CHIPS_PER_TURN,
  COUPLES_POOLS,
  SWAPS,
  WISHES,
  adjust,
  newMatch,
  other,
  results,
  setWishes,
  sign,
  tableTotals,
  takeOver,
} from '../logic/couples';
import type { CouplesPool, Match, RecapItem, Seat } from '../logic/couples';
import { summarize } from '../logic/game';
import { formatCents, formatCentsShort } from '../logic/money';
import { saveMatch } from '../logic/saveMatch';
import type { SavedData } from '../logic/storage';
import { VictoryStage } from './Celebration';
import { CouplesTable, HeartIcon } from './CouplesTable';
import { Goblin } from './Goblin';
import { SplitBar } from './SplitBar';

const jarName = (id: JarId) => JARS.find((j) => j.id === id)!.name;
const SEATS: readonly Seat[] = [0, 1];

interface Props {
  data: SavedData;
  update: Update;
  onExit: () => void;
}

/** Couples mode: takes over the screen until the players leave. The game is saved as they go. */
export function Couples({ data, update, onExit }: Props) {
  const { setup, couples: m } = data;
  const names: [string, string] = [poolLabel(setup, 'partnerA'), poolLabel(setup, 'partnerB')];
  const change = (fn: (m: Match) => Match) =>
    update((d) => (d.couples ? { ...d, couples: fn(d.couples) } : d));

  if (!m) {
    return (
      <Intro
        data={data}
        names={names}
        onStart={(pool, first) =>
          update((d) => ({ ...d, couples: newMatch(d.setup, pool, first) }))
        }
        onExit={onExit}
      />
    );
  }

  const leave = (
    <button type="button" className="btn btn-quiet" onClick={onExit}>
      Finish later
    </button>
  );

  switch (m.phase) {
    case 'wish':
      return (
        <WishScreen
          key={m.turn}
          name={names[m.turn]}
          partner={names[other(m.turn)]}
          onDone={(jars) => change((x) => setWishes(x, jars))}
          leave={leave}
        />
      );
    case 'pass':
      return (
        <Card
          key={`pass-${m.turn}`}
          title={`Pass to ${names[m.turn]}`}
          className="pass-card"
          before={<Goblin mood="smug" size={132} decorative />}
        >
          {m.recap.length > 0 ? (
            <Recap name={names[other(m.turn)]} items={m.recap} />
          ) : (
            <p className="lede">
              {m.wishes[m.turn].length === WISHES
                ? 'Both secrets are locked in. Time to place some chips.'
                : `${names[other(m.turn)]}’s secret jars are locked in. Your turn to pick.`}
            </p>
          )}
          {m.lastTurn && (
            <p className="lede">
              The pile is empty, so this is the final turn. Swap a chip, set your hearts, then
              reveal.
            </p>
          )}
          <div className="setup-actions">
            <button
              type="button"
              className="btn btn-primary btn-big"
              onClick={() => change(takeOver)}
            >
              I’m {names[m.turn]}
            </button>
            {leave}
          </div>
        </Card>
      );
    case 'play':
    case 'adjust':
      return (
        <CouplesTable
          key={`${m.phase}-${m.turn}`}
          match={m}
          names={names}
          sound={data.sound}
          onChange={change}
          heading={
            <header className="topbar couples-top">
              <Heading>
                {m.phase === 'adjust' ? 'Change it together' : `${names[m.turn]}’s turn`}
              </Heading>
              {leave}
            </header>
          }
        />
      );
    case 'reveal':
      return (
        <Reveal
          match={m}
          names={names}
          onSign={(seat) => {
            if (m.signed[other(seat)] && !m.signed[seat]) {
              buzz('win');
              if (data.sound) playWin();
            }
            change((x) => sign(x, seat));
          }}
          onAdjust={() => change(adjust)}
          leave={leave}
        />
      );
    case 'won':
      return (
        <Won
          data={data}
          match={m}
          onSave={() => {
            update((d) => (d.couples ? (saveMatch(d, d.couples, new Date()) ?? d) : d));
            onExit();
          }}
          onDiscard={() => {
            update((d) => ({ ...d, couples: null }));
            onExit();
          }}
        />
      );
  }
}

/** Each screen's title takes focus, so screen readers and keyboards start at the top. */
function Heading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1} className="title couples-title">
      {children}
    </h1>
  );
}

function Card({
  title,
  className = '',
  before,
  children,
}: {
  title: string;
  className?: string;
  before?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="setup">
      <div className={`setup-card couples-card ${className}`}>
        {before}
        <Heading>{title}</Heading>
        {children}
      </div>
    </main>
  );
}

function Intro({
  data,
  names,
  onStart,
  onExit,
}: {
  data: SavedData;
  names: [string, string];
  onStart: (pool: CouplesPool, first: Seat) => void;
  onExit: () => void;
}) {
  const { setup } = data;
  const [pool, setPool] = useState<CouplesPool>('household');
  const [first, setFirst] = useState<Seat>(0);
  const empty = setup.amounts[pool] <= 0;
  return (
    <Card title="Couples mode">
      <p className="lede couples-goal">
        Split the paycheck together, and work out which two jars matter most to each other.
      </p>
      <ol className="rules">
        <li>
          <b>Pick {WISHES} secret jars</b> that matter most to you this payday.
        </li>
        <li>
          <b>Take turns</b> placing up to {CHIPS_PER_TURN} chips, then pass the phone. You also get{' '}
          {SWAPS} swaps a game, to move one of your partner’s chips to another jar.
        </li>
        <li>
          <b>Read their chips.</b> Put your {WISHES} hearts on the jars you think they picked. Your
          guesses stay secret until the end.
        </li>
        <li>
          <b>Win together</b> when the pile hits $0.00 and you both sign it.
        </li>
      </ol>
      <fieldset>
        <legend>Which pile?</legend>
        {COUPLES_POOLS.map((p) => (
          <label key={p} className="check">
            <input type="radio" name="pool" checked={pool === p} onChange={() => setPool(p)} />
            {poolLabel(setup, p)}, {formatCentsShort(setup.amounts[p])}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Who goes first?</legend>
        {SEATS.map((s) => (
          <label key={s} className="check">
            <input type="radio" name="first" checked={first === s} onChange={() => setFirst(s)} />
            {names[s]}
          </label>
        ))}
      </fieldset>
      <p className="note">
        {empty
          ? 'That pile is empty. Add pay amounts in Settings first.'
          : 'You start with empty jars. Your real ones don’t change unless you win and save.'}
      </p>
      <div className="setup-actions">
        <button
          type="button"
          className="btn btn-primary btn-big"
          disabled={empty}
          onClick={() => onStart(pool, first)}
        >
          Start
        </button>
        <button type="button" className="btn btn-quiet" onClick={onExit}>
          Back
        </button>
      </div>
    </Card>
  );
}

function WishScreen({
  name,
  partner,
  onDone,
  leave,
}: {
  name: string;
  partner: string;
  onDone: (jars: JarId[]) => void;
  leave: ReactNode;
}) {
  const [picks, setPicks] = useState<JarId[]>([]);
  return (
    <Card title={`${name}, pick ${WISHES} secret jars`}>
      <p className="lede">
        Which two matter most to you this payday? Keep the screen to yourself: {partner} will try to
        work it out from your chips.
      </p>
      <div className="wish-grid" role="group" aria-label="Jars">
        {JARS.map((j) => {
          const on = picks.includes(j.id);
          return (
            <button
              key={j.id}
              type="button"
              className="wish"
              aria-pressed={on}
              disabled={!on && picks.length === WISHES}
              onClick={() => setPicks((p) => (on ? p.filter((x) => x !== j.id) : [...p, j.id]))}
            >
              <span className="swatch" style={{ background: j.color }} aria-hidden="true" />
              {j.name}
              {on && <HeartIcon />}
            </button>
          );
        })}
      </div>
      <div className="setup-actions">
        <button
          type="button"
          className="btn btn-primary btn-big"
          disabled={picks.length !== WISHES}
          onClick={() => onDone(picks)}
        >
          Lock them in
        </button>
        {leave}
      </div>
    </Card>
  );
}

function recapText(x: RecapItem): string {
  const money = formatCentsShort(x.value);
  return x.type === 'place'
    ? `Put ${money} in ${jarName(x.jar)}`
    : `Moved ${money} from ${jarName(x.from)} to ${jarName(x.to)}`;
}

function Recap({ name, items }: { name: string; items: readonly RecapItem[] }) {
  return (
    <div className="recap">
      <p className="eyebrow">Clues from {name}</p>
      <ul>
        {items.map((x, i) => (
          <li key={i}>{recapText(x)}</li>
        ))}
      </ul>
      <p className="recap-ask">Which {WISHES} secret jars do you think they picked?</p>
    </div>
  );
}

const HEADLINES = [
  'Full of surprises',
  'One lucky guess',
  'Halfway there',
  'Very much in tune',
  'Mind readers',
];

function Reveal({
  match: m,
  names,
  onSign,
  onAdjust,
  leave,
}: {
  match: Match;
  names: [string, string];
  onSign: (seat: Seat) => void;
  onAdjust: () => void;
  leave: ReactNode;
}) {
  const r = results(m);
  const totals = tableTotals(m);
  const missed = SEATS.flatMap((s) =>
    r.seats[s].wishes.filter((w) => !w.found).map((w) => ({ seat: s, jar: w.jar })),
  )[0];
  return (
    <Card title={HEADLINES[r.found] ?? ''} className="reveal-card">
      <p className="reveal-score">
        <span aria-hidden="true">
          {Array.from({ length: r.of }, (_, i) => (
            <HeartIcon key={i} filled={i < r.found} />
          ))}
        </span>
        Together you found {r.found} of {r.of} secret jars.
      </p>
      <div className="reveal-seats">
        {SEATS.map((s) => (
          <section key={s} aria-label={`${names[s]}’s secret jars`}>
            <h2>{names[s]} picked</h2>
            <ul>
              {r.seats[s].wishes.map((w) => (
                <li key={w.jar} data-found={w.found || undefined}>
                  <HeartIcon filled={w.found} />
                  <span>
                    <b>{jarName(w.jar)}</b>, {formatCentsShort(totals[w.jar])}
                    <small>
                      {w.found ? `${names[other(s)]} found it` : `${names[other(s)]} missed it`}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {missed && (
        <p className="lede">
          Worth asking: {names[missed.seat]}, why {jarName(missed.jar)} this time?
        </p>
      )}
      <SplitBar
        parts={totals}
        unassigned={0}
        describe={(jar, w) =>
          `${jar === 'unassigned' ? 'Unassigned' : jarName(jar)}: ${formatCents(w)}`
        }
      />
      <h2 className="sign-title">Happy with this budget? Both sign to win.</h2>
      <div className="sign-row">
        {SEATS.map((s) => (
          <button
            key={s}
            type="button"
            className="btn btn-ghost sign"
            aria-pressed={m.signed[s]}
            onClick={() => onSign(s)}
          >
            {m.signed[s] ? `${names[s]} signed` : `Sign as ${names[s]}`}
          </button>
        ))}
      </div>
      <div className="setup-actions">
        <button type="button" className="btn btn-quiet" onClick={onAdjust}>
          Change something first
        </button>
        {leave}
      </div>
    </Card>
  );
}

function Won({
  data,
  match: m,
  onSave,
  onDiscard,
}: {
  data: SavedData;
  match: Match;
  onSave: () => void;
  onDiscard: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const pool = poolLabel(data.setup, m.pool);
  const r = results(m);
  const existing = summarize(data.game, data.setup, m.pool).allocated;
  const payChanged = data.setup.amounts[m.pool] !== m.total;
  return (
    <main className="game">
      <div className="celebration-grid">
        <VictoryStage confetti={!reducedMotion} />
        <section className="results-card won-card">
          <div className="results-eyebrow">Couples mode · {pool}</div>
          <Heading>You both won</Heading>
          <p>
            Signed by both of you, with {r.found} of {r.of} secret jars found.
          </p>
          <p>
            {payChanged
              ? `The ${pool} amount changed since you started, so this split no longer fits and can’t be saved.`
              : existing > 0
                ? `Saving replaces the ${formatCentsShort(existing)} already in your ${pool} jars. You can undo it in History.`
                : `Save it to make this your real ${pool} budget.`}
          </p>
          <div className="results-actions">
            {!payChanged && (
              <button type="button" className="btn-card btn-card-solid" onClick={onSave}>
                Save to {pool}
              </button>
            )}
            <button type="button" className="btn-card btn-card-outline" onClick={onDiscard}>
              Finish without saving
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
