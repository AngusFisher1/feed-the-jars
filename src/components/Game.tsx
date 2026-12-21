import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useEffect, useRef, useState } from 'react';
import { playClink, playUndo, playWin } from '../audio';
import { useIdle } from '../hooks/useIdle';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { crossedTarget, jarStage, jarTarget, meterState } from '../logic/progress';
import { CHIPS, JARS, JAR_IDS, POOL_IDS, chipDef, poolLabel } from '../logic/config';
import type { ChipKind, JarId, PoolId } from '../logic/config';
import {
  addChip,
  canUndo,
  chipValue,
  formatTenths,
  isChipEnabled,
  jarChips,
  percentTenths,
  remaining,
  resetPool,
  summarize,
  undoJar,
} from '../logic/game';
import { formatCents } from '../logic/money';
import { react } from '../logic/reactions';
import type { DropEvent, Reaction } from '../logic/reactions';
import { shareUrl, toTenths } from '../logic/share';
import type { SavedData } from '../logic/storage';
import { ChipView, TrayChip } from './Chip';
import { Confetti } from './Confetti';
import { GoblinPanel } from './Goblin';
import { Jar } from './Jar';
import { Meter } from './Meter';
import { SplitBar } from './SplitBar';

interface Props {
  data: SavedData;
  update: (fn: (d: SavedData) => SavedData) => void;
  onEditSetup: () => void;
}

export function Game({ data, update, onEditSetup }: Props) {
  const { setup, game, activePool: pool, sound } = data;
  const reducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<ChipKind | null>(null);
  const [dragKind, setDragKind] = useState<ChipKind | null>(null);
  const [bounceFrom, setBounceFrom] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [receiving, setReceiving] = useState<JarId | null>(null);
  const receiveTimer = useRef<number | undefined>(undefined);
  const toastTimer = useRef<number | undefined>(undefined);

  const sensors = useSensors(
    // Pointer events cover mouse, pen and touch. A small distance keeps taps as clicks.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const summary = summarize(game, setup, pool);
  const rem = summary.remaining;
  const fromMirroring = pool !== 'household' && game.pools[pool].some((c) => c.source === 'mirror');
  const [lastDrop, setLastDrop] = useState<DropEvent | null>(null);
  const [advice, setAdvice] = useState<JarId | null>(null);
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const usedTenths = Math.min(1000, Math.max(0, percentTenths(summary.allocated, summary.total)));
  const meter = meterState(summary.allocated, summary.total);
  const idle = useIdle(rem, dragKind !== null);

  const ownChips = game.pools[pool].filter((c) => c.source !== 'mirror');
  const lastOwn = ownChips.reduce<(typeof ownChips)[number] | null>(
    (m, c) => (!m || c.id > m.id ? c : m),
    null,
  );
  // Derive the goblin's reaction from state. react() returns the previous object when
  // nothing relevant changed, so this only sets state when the goblin has something new.
  const nextReaction = react(
    {
      summary,
      idleMs: idle.idleMs,
      nudging: idle.nudging,
      lastDrop,
      advice,
      fromMirroring,
      finishedWithRest: lastOwn?.kind === 'rest',
    },
    reaction,
  );
  if (nextReaction !== reaction) {
    setReaction(nextReaction);
    if (nextReaction.advice) setAdvice(nextReaction.advice);
    else if (nextReaction.trigger === 'smug') setAdvice(null);
  }

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
      window.clearTimeout(receiveTimer.current);
    },
    [],
  );

  function flash(msg: string) {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }

  function place(jar: JarId, kind: ChipKind) {
    const before = remaining(game, setup, pool);
    const next = addChip(game, setup, pool, jar, kind);
    if (next === game) return;
    const after = remaining(next, setup, pool);
    const target = jarTarget(jar, summary.total);
    setLastDrop({
      id: game.nextId,
      jar,
      kind,
      crossedTarget: crossedTarget(summary.jars[jar], summary.jars[jar] + (before - after), target),
      first: game.pools[pool].every((c) => c.source === 'mirror'),
    });
    setBounceFrom(game.nextId);
    setReceiving(jar);
    window.clearTimeout(receiveTimer.current);
    receiveTimer.current = window.setTimeout(() => setReceiving(null), 260);
    update((d) => ({ ...d, game: next }));
    if (selected && !isChipEnabled(selected, after)) setSelected(null);
    if (before > 0 && after === 0) {
      if (!reducedMotion) setBurst((b) => b + 1);
      if (sound) playWin();
    } else if (sound) {
      playClink();
    }
  }

  function undo(jar: JarId) {
    const next = undoJar(game, pool, jar);
    if (next === game) return;
    setBounceFrom(null);
    setLastDrop(null);
    update((d) => ({ ...d, game: next }));
    if (sound) playUndo();
  }

  function dump() {
    setBounceFrom(null);
    setLastDrop(null);
    setSelected(null);
    update((d) => ({ ...d, game: resetPool(d.game, d.activePool) }));
    if (sound) playUndo();
  }

  function switchPool(p: PoolId) {
    setSelected(null);
    setBounceFrom(null);
    setLastDrop(null);
    update((d) => ({ ...d, activePool: p }));
  }

  function onDragStart(e: DragStartEvent) {
    setDragKind((e.active.data.current?.kind as ChipKind | undefined) ?? null);
  }

  function onDragEnd(e: DragEndEvent) {
    const kind = e.active.data.current?.kind as ChipKind | undefined;
    setDragKind(null);
    if (kind && e.over && (JAR_IDS as readonly string[]).includes(String(e.over.id))) {
      place(e.over.id as JarId, kind);
    }
  }

  async function share() {
    const url = shareUrl(
      new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
      toTenths(summary.jars, summary.total),
    );
    try {
      await navigator.clipboard.writeText(url);
      flash('Link copied. It holds percentages only, no dollar amounts.');
    } catch {
      window.prompt('Copy this link (percentages only, no dollar amounts):', url);
    }
  }

  const selectedValue = selected ? chipValue(selected, rem) : 0;
  const canAdd = selected !== null && isChipEnabled(selected, rem) && selectedValue > 0;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragKind(null)}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            'Drag this chip into a jar, or press Enter to select it and then use a jar’s Add button.',
        },
      }}
    >
      <main className={`game${reducedMotion ? ' reduce-motion' : ''}`}>
        <header className="topbar">
          <div className="brand">
            <h1 className="title">Feed the Jars</h1>
            <p className="lede">
              Drag chips into jars (or tap a chip, then Add). Every dollar needs a job before the
              goblin calms down.
            </p>
          </div>
          <nav className="pool-tabs" aria-label="Pools">
            {POOL_IDS.map((p) => (
              <button
                key={p}
                type="button"
                className={`pool-tab${p === pool ? ' is-active' : ''}`}
                aria-pressed={p === pool}
                onClick={() => switchPool(p)}
              >
                {poolLabel(setup, p)}
              </button>
            ))}
          </nav>
        </header>

        <div className="top-row">
          <section className="panel bank" aria-label="Unemployed dollars and chips">
            <div className="bank-numbers">
              <Meter allocated={summary.allocated} total={summary.total} nudging={idle.nudging}>
                of {formatCents(summary.total)} · {formatTenths(usedTenths)} assigned
                {rem < 0 && <strong className="neg-note"> · over by {formatCents(-rem)}</strong>}
              </Meter>
            </div>
            <div
              className="chip-tray"
              role="group"
              aria-label="Chips"
              data-wiggle={idle.nudgeCount === 0 ? undefined : idle.nudgeCount % 2}
            >
              {CHIPS.map((def) => (
                <TrayChip
                  key={def.kind}
                  def={def}
                  rem={rem}
                  selected={selected === def.kind}
                  pulse={def.kind === 'rest' && meter.stage === 'last'}
                  onSelect={(k) => setSelected((s) => (s === k ? null : k))}
                />
              ))}
            </div>
          </section>
          <GoblinPanel
            mood={nextReaction.mood}
            bubble={nextReaction.bubble}
            text={nextReaction.line}
          />
        </div>

        <div className="jars">
          {JARS.map((jar) => (
            <Jar
              key={`${pool}-${jar.id}`}
              jar={jar}
              chips={jarChips(game, pool, jar.id)}
              total={summary.jars[jar.id]}
              pctText={formatTenths(percentTenths(summary.jars[jar.id], summary.total))}
              stage={jarStage(summary.jars[jar.id], jarTarget(jar.id, summary.total))}
              receiving={!reducedMotion && receiving === jar.id}
              guide={false}
              canAdd={canAdd}
              canUndo={canUndo(game, pool, jar.id)}
              bounceFrom={reducedMotion ? null : bounceFrom}
              onAdd={() => selected && place(jar.id, selected)}
              onUndo={() => undo(jar.id)}
            />
          ))}
        </div>

        <footer className="bottombar">
          <div className="eyebrow">The split</div>
          <SplitBar
            parts={summary.jars}
            unassigned={Math.max(0, rem)}
            describe={(jar, w) =>
              `${jar === 'unassigned' ? 'Unassigned' : JARS.find((j) => j.id === jar)!.name}: ${formatCents(w)}`
            }
          />
          <div className="bottom-actions">
            <button type="button" className="btn btn-ghost" onClick={dump}>
              Dump the jars
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={share}
              disabled={summary.allocated === 0}
            >
              Share my split
            </button>
            <button type="button" className="btn btn-quiet" onClick={onEditSetup}>
              Setup
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              aria-pressed={sound}
              onClick={() => update((d) => ({ ...d, sound: !d.sound }))}
            >
              Sound: {sound ? 'on' : 'off'}
            </button>
          </div>
        </footer>

        {burst > 0 && !reducedMotion && <Confetti key={burst} />}
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      </main>
      {/* No return animation: a dropped chip falls into its jar instead (mini chip drop + land). */}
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
