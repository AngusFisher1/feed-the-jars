import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { playClink, playUndo } from '../audio';
import type { GoblinMood } from '../art/goblinShapes';
import { usePhone, useReducedMotion } from '../hooks/useReducedMotion';
import { CHIPS, JARS, JAR_IDS, chipDef } from '../logic/config';
import type { ChipKind, JarDef, JarId } from '../logic/config';
import {
  CHIPS_PER_TURN,
  SWAPS,
  WISHES,
  canEndTurn,
  canHeart,
  canPlace,
  chipLock,
  chipsLeft,
  doneAdjusting,
  endTurn,
  left,
  other,
  place,
  swap,
  swappable,
  tableTotals,
  takeBack,
  toggleHeart,
  undoMove,
  visibleHearts,
} from '../logic/couples';
import type { Match } from '../logic/couples';
import { formatTenths, percentTenths } from '../logic/game';
import { formatCents, formatCentsShort } from '../logic/money';
import { jarStage, jarTarget, spillChips } from '../logic/progress';
import { ChipView, MiniChip, TrayChip } from './Chip';
import { GoblinPanel } from './Goblin';
import { JarGlass, MAX_VISIBLE_CHIPS } from './Jar';
import { Meter } from './Meter';
import { overJars } from './overJars';

const jarName = (id: JarId) => JARS.find((j) => j.id === id)!.name;
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

export function HeartIcon({ filled = true }: { filled?: boolean }) {
  return (
    <svg className="heart-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20.5 C5 15.5 2.5 12 2.5 8.5 A4.8 4.8 0 0 1 12 6.8 A4.8 4.8 0 0 1 21.5 8.5 C21.5 12 19 15.5 12 20.5 Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MoveIcon() {
  return (
    <svg className="heart-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 8 H19 M15 4 L19 8 L15 12 M20 16 H5 M9 12 L5 16 L9 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** What the player can still do, how many of each are left, and what each one is for. */
function TurnBudget({ match: m, them }: { match: Match; them: string }) {
  const empty = left(m) === 0;
  const items = [
    {
      one: 'chip',
      left: empty ? 0 : chipsLeft(m),
      of: CHIPS_PER_TURN,
      icon: <span className="pip-chip" />,
      about: empty ? 'The pile is empty.' : `Place 1 to ${CHIPS_PER_TURN} in any jars, then pass.`,
    },
    {
      one: 'heart',
      left: WISHES - m.hearts[m.turn].length,
      of: WISHES,
      icon: <HeartIcon />,
      about: `Your secret guesses. Tap the heart under a jar you think ${them} picked.`,
    },
    {
      one: 'swap',
      left: m.swaps[m.turn],
      of: SWAPS,
      icon: <MoveIcon />,
      about: `Tap the arrows to move one of ${them}’s chips to another jar. ${SWAPS} per game.`,
    },
  ];
  return (
    <ul className="turn-budget" aria-label="What you have left">
      {items.map((x) => (
        <li key={x.one}>
          <span className="pips" aria-hidden="true">
            {Array.from({ length: x.of }, (_, i) => (
              <span key={i} className="pip" data-used={i >= x.left || undefined}>
                {x.icon}
              </span>
            ))}
          </span>
          <b>{count(x.left, x.one)} left</b>
          <span className="turn-about">{x.about}</span>
        </li>
      ))}
    </ul>
  );
}

interface TableProps {
  match: Match;
  names: [string, string];
  sound: boolean;
  onChange: (fn: (m: Match) => Match) => void;
  heading: ReactNode;
}

/** The jars during a turn, or while both make changes at the end. */
export function CouplesTable({ match: m, names, sound, onChange, heading }: TableProps) {
  const reducedMotion = useReducedMotion();
  const phone = usePhone();
  const [selected, setSelected] = useState<ChipKind | null>(null);
  const [dragKind, setDragKind] = useState<ChipKind | null>(null);
  const [moving, setMoving] = useState<JarId | null>(null);
  const [freshFrom, setFreshFrom] = useState<number | null>(null);
  const [peek, setPeek] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const together = m.phase === 'adjust';
  const me = m.turn;
  const them = names[other(me)];
  const rem = left(m);
  const totals = tableTotals(m);
  const chosen = selected && canPlace(m, selected) ? selected : null;
  const heartsLeft = WISHES - m.hearts[me].length;

  function drop(jar: JarId, kind: ChipKind) {
    if (!canPlace(m, kind)) return;
    setMoving(null);
    setFreshFrom(m.nextId);
    onChange((x) => place(x, jar, kind));
    if (sound) playClink();
  }

  function onJar(jar: JarId) {
    if (moving) {
      if (moving !== jar) {
        onChange((x) => swap(x, moving, jar));
        if (sound) playClink();
      }
      setMoving(null);
    } else if (chosen) {
      drop(jar, chosen);
    }
  }

  function onDragEnd(e: DragEndEvent) {
    const kind = e.active.data.current?.kind as ChipKind | undefined;
    setDragKind(null);
    if (kind && e.over && (JAR_IDS as readonly string[]).includes(String(e.over.id))) {
      drop(e.over.id as JarId, kind);
    }
  }

  const { mood, line } = hostLine(m, them, moving);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={overJars}
      autoScroll={!phone}
      onDragStart={(e) => setDragKind((e.active.data.current?.kind as ChipKind) ?? null)}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragKind(null)}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Drag this chip into a jar, or press Enter to select it and then use a jar’s Add button.',
        },
      }}
    >
      <main className={`game couples-table${reducedMotion ? ' reduce-motion' : ''}`}>
        {heading}
        <div className="top-row">
          <section className="panel bank" aria-label="Unemployed dollars and chips">
            {!together && <TurnBudget match={m} them={them} />}
            <div className="bank-numbers">
              <Meter allocated={m.total - rem} total={m.total}>
                of {formatCents(m.total)}
              </Meter>
            </div>
            <div className="chip-tray" role="group" aria-label="Chips">
              {!together && (
                <div className="tray-left" aria-hidden="true">
                  <span>{count(rem === 0 ? 0 : chipsLeft(m), 'chip')} left</span>
                  <span>
                    <HeartIcon /> {count(heartsLeft, 'heart')}
                  </span>
                  <span>
                    <MoveIcon /> {count(m.swaps[me], 'swap')}
                  </span>
                </div>
              )}
              {CHIPS.map((def) => (
                <TrayChip
                  key={def.kind}
                  def={def}
                  rem={rem}
                  selected={chosen === def.kind}
                  pulse={false}
                  locked={chipLock(m, def.kind)}
                  onSelect={(k) => {
                    setMoving(null);
                    setSelected((s) => (s === k ? null : k));
                  }}
                />
              ))}
            </div>
            <div className="turn-actions">
              {together ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={rem !== 0}
                  onClick={() => onChange(doneAdjusting)}
                >
                  Done changing
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!canEndTurn(m)}
                    onClick={() => onChange(endTurn)}
                  >
                    {m.lastTurn ? 'Reveal the secret jars' : `Pass to ${them}`}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={m.moves.length === 0}
                    onClick={() => {
                      setMoving(null);
                      setFreshFrom(null);
                      onChange(undoMove);
                      if (sound) playUndo();
                    }}
                  >
                    Undo
                  </button>
                  <button
                    type="button"
                    className="btn btn-quiet"
                    aria-expanded={peek}
                    onClick={() => setPeek((p) => !p)}
                  >
                    {peek ? 'Hide my secret jars' : 'My secret jars'}
                  </button>
                  {peek && (
                    <p className="peek" role="status">
                      {m.wishes[me].map(jarName).join(' and ')}
                    </p>
                  )}
                </>
              )}
            </div>
          </section>
          <GoblinPanel mood={mood} bubble="normal" text={line} />
        </div>

        <div className="jars">
          {JARS.map((jar) => (
            <CouplesJar
              key={jar.id}
              jar={jar}
              match={m}
              names={names}
              total={totals[jar.id]}
              freshFrom={reducedMotion ? null : freshFrom}
              moving={moving}
              canAdd={moving ? moving !== jar.id : chosen !== null}
              onAdd={() => onJar(jar.id)}
              onHeart={() => onChange((x) => toggleHeart(x, jar.id))}
              onMove={() => {
                setSelected(null);
                setMoving((from) => (from === jar.id ? null : jar.id));
              }}
              onTakeBack={() => {
                setFreshFrom(null);
                onChange((x) => takeBack(x, jar.id));
                if (sound) playUndo();
              }}
            />
          ))}
        </div>
        {!together && (
          <p className="note chip-key">
            <span>
              <span className="mini-chip" aria-hidden="true" /> {names[0]}: dashed edge
            </span>
            <span>
              <span className="mini-chip is-solid" aria-hidden="true" /> {names[1]}: solid edge
            </span>
          </p>
        )}
      </main>
      <DragOverlay dropAnimation={null}>
        {dragKind ? (
          <div className="chip-overlay">
            <ChipView def={chipDef(dragKind)} state="grabbed" />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function hostLine(
  m: Match,
  them: string,
  moving: JarId | null,
): { mood: GoblinMood; line: string } {
  if (moving) {
    return { mood: 'suspicious', line: `Where should ${them}’s chip from ${jarName(moving)} go?` };
  }
  if (m.phase === 'adjust') {
    return left(m) === 0
      ? { mood: 'smug', line: 'All placed. Take a chip out to change something.' }
      : { mood: 'neutral', line: 'No turns now. Move things around until it’s back to $0.00.' };
  }
  const heartsLeft = WISHES - m.hearts[m.turn].length;
  if (m.lastTurn) {
    return heartsLeft > 0
      ? { mood: 'hungry', line: 'Last turn, and you have hearts left. Which jars did they pick?' }
      : { mood: 'suspicious', line: 'Last turn. Happy with where your hearts are?' };
  }
  if (left(m) === 0) {
    return { mood: 'cheering', line: `The pile is empty. ${them} gets one final turn.` };
  }
  if (chipsLeft(m) === 0) {
    return { mood: 'proud', line: `That’s your three. Pass it to ${them}.` };
  }
  if (m.chips.length === 0) {
    return {
      mood: 'hungry',
      line: 'Your chips are your only hints. Don’t say your picks out loud.',
    };
  }
  if (heartsLeft > 0 && m.chips.length >= 6) {
    return { mood: 'suspicious', line: `Any pattern in ${them}’s chips? Put a heart on it.` };
  }
  return { mood: 'neutral', line: `Place up to three chips, then pass to ${them}.` };
}

interface CouplesJarProps {
  jar: JarDef;
  match: Match;
  names: [string, string];
  total: number;
  freshFrom: number | null;
  moving: JarId | null;
  canAdd: boolean;
  onAdd: () => void;
  onHeart: () => void;
  onMove: () => void;
  onTakeBack: () => void;
}

function CouplesJar({
  jar,
  match: m,
  names,
  total,
  freshFrom,
  moving,
  canAdd,
  onAdd,
  onHeart,
  onMove,
  onTakeBack,
}: CouplesJarProps) {
  const { setNodeRef, isOver } = useDroppable({ id: jar.id });
  const chips = m.chips.filter((c) => c.jar === jar.id);
  const stage = jarStage(total, jarTarget(jar.id, m.total));
  const { inside, spilled } = spillChips(stage, chips);
  const hidden = Math.max(0, inside.length - MAX_VISIBLE_CHIPS);
  const chip = (c: (typeof chips)[number]) => (
    <MiniChip
      key={c.id}
      def={chipDef(c.kind)}
      solid={c.by === 1}
      fresh={freshFrom !== null && c.id >= freshFrom}
      title={`${formatCents(c.value)}${c.by === null ? '' : `, from ${names[c.by]}`}`}
    />
  );
  const together = m.phase === 'adjust';
  const them = names[other(m.turn)];
  const hearts = visibleHearts(m, jar.id);
  const mine = m.hearts[m.turn].includes(jar.id);
  const pct = formatTenths(percentTenths(total, m.total));
  const source = moving === jar.id;
  return (
    <section
      className="jar"
      data-jar={jar.id}
      aria-label={`${jar.name}: ${formatCents(total)}, ${pct} of pile`}
    >
      <header className="jar-head">
        <h2 className="jar-name">{jar.name}</h2>
        <div className="jar-amount">{formatCentsShort(total)}</div>
        <div className="jar-pct">
          {pct}
          <span className="jar-aim">
            <span className="jar-sep"> · </span>aim {jar.target}%
          </span>
        </div>
      </header>
      <div
        className="jar-tap"
        data-can-add={canAdd || undefined}
        onClick={canAdd ? onAdd : undefined}
      >
        <JarGlass
          ref={setNodeRef}
          jar={jar}
          stage={stage}
          glow={isOver || source}
          spill={spilled.map(chip)}
        >
          {inside.slice(0, MAX_VISIBLE_CHIPS).map(chip)}
          {chips.length === 0 && <span className="jar-empty">drop chips here</span>}
        </JarGlass>
      </div>
      <div className="jar-hearts">
        {hearts.map((s) => (
          <span key={s} className="heart-tag">
            <HeartIcon />
            <span className="heart-name">{together ? names[s] : 'Your guess'}</span>
          </span>
        ))}
        {hidden > 0 && <span className="jar-more">+{hidden}</span>}
      </div>
      <div className="couples-jar-actions">
        <button
          type="button"
          className="jar-add"
          style={{ background: jar.color }}
          disabled={!canAdd}
          onClick={onAdd}
          aria-label={
            moving ? `Move ${them}’s chip to ${jar.name}` : `Add selected chip to ${jar.name}`
          }
        >
          {moving && !source ? 'Here' : 'Add'}
        </button>
        {together ? (
          <button
            type="button"
            className="jar-undo"
            disabled={chips.length === 0}
            onClick={onTakeBack}
            aria-label={`Take last chip out of ${jar.name}`}
          >
            Take out
          </button>
        ) : (
          <>
            <button
              type="button"
              className="jar-undo jar-heart"
              aria-pressed={mine}
              disabled={!canHeart(m, jar.id)}
              onClick={onHeart}
              aria-label={`Heart on ${jar.name}: ${them} picked this`}
              title={`I think ${them} picked this`}
            >
              <HeartIcon filled={mine} />
            </button>
            <button
              type="button"
              className="jar-undo"
              aria-pressed={source}
              disabled={!source && !swappable(m, jar.id)}
              onClick={onMove}
              aria-label={
                source ? 'Cancel the swap' : `Move ${them}’s last chip out of ${jar.name}`
              }
              title={source ? 'Cancel' : `Move ${them}’s last chip to another jar`}
            >
              <MoveIcon />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
