import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useReducer, useState } from 'react';
import { ChipView, TrayChip } from '../components/Chip';
import { Confetti } from '../components/Confetti';
import { Bubble, Goblin } from '../components/Goblin';
import { Jar } from '../components/Jar';
import { overJars } from '../components/overJars';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useWatchChip } from '../hooks/useWatchChip';
import { CHIPS, chipDef } from '../logic/config';
import type { ChipKind, JarId } from '../logic/config';
import { formatTenths, isChipEnabled, percentTenths } from '../logic/game';
import { formatCents } from '../logic/money';
import { jarStage, jarTarget } from '../logic/progress';
import { Props } from './Extras';
import { DEMO_JARS, DEMO_TOTAL, demoChips, demoLeft, demoStart, demoStep } from './demoGame';

export function Demo() {
  const [state, act] = useReducer(demoStep, undefined, demoStart);
  const [selected, setSelected] = useState<ChipKind | null>('100');
  const [dragging, setDragging] = useState<ChipKind | null>(null);
  const [freshFrom, setFreshFrom] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  useWatchChip(dragging !== null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const left = demoLeft(state);
  const chosen = selected && isChipEnabled(selected, left) ? selected : null;

  function place(jar: JarId, kind: ChipKind) {
    if (!isChipEnabled(kind, left)) return;
    setFreshFrom(state.game.nextId);
    act({ type: 'place', jar, kind });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={overJars}
      autoScroll={false}
      onDragStart={(e) => setDragging(e.active.data.current?.kind as ChipKind)}
      onDragCancel={() => setDragging(null)}
      onDragEnd={(e) => {
        setDragging(null);
        const kind = e.active.data.current?.kind as ChipKind | undefined;
        if (kind && e.over) place(e.over.id as JarId, kind);
      }}
    >
      <section className="demo" aria-label="Try it: a sample $2,000 pile">
        <div className="demo-goblin">
          <Goblin mood={state.reaction?.mood ?? 'neutral'} size={196} decorative />
          <Bubble variant={state.reaction?.bubble ?? 'normal'} live>
            {state.reaction?.line}
          </Bubble>
        </div>
        <div className="demo-table" data-won={left === 0 || undefined}>
          {left === 0 && <Confetti count={40} still={reducedMotion} />}
          <div className="demo-pile">
            <span>Unemployed dollars</span>
            <b data-done={left === 0 || undefined}>{formatCents(left)}</b>
          </div>
          <Props />
          <div className="demo-jars">
            {DEMO_JARS.map((jar) => {
              const chips = demoChips(state, jar.id);
              const total = chips.reduce((s, c) => s + c.value, 0);
              return (
                <Jar
                  key={jar.id}
                  jar={jar}
                  chips={chips}
                  total={total}
                  pctText={formatTenths(percentTenths(total, DEMO_TOTAL))}
                  target={jarTarget(jar.id, DEMO_TOTAL)}
                  closed={left === 0}
                  stage={jarStage(total, jarTarget(jar.id, DEMO_TOTAL))}
                  canAdd={chosen !== null}
                  canUndo={chips.length > 0}
                  bounceFrom={reducedMotion ? null : freshFrom}
                  receiving={false}
                  guide={false}
                  onAdd={() => chosen && place(jar.id, chosen)}
                  onUndo={() => {
                    setFreshFrom(null);
                    act({ type: 'undo', jar: jar.id });
                  }}
                />
              );
            })}
          </div>
          {left === 0 ? (
            <div className="demo-done">
              <p>That's the whole game. Now do it with your real paycheck.</p>
              <a className="cta" href="../">
                Play for real
              </a>
              <button
                type="button"
                className="cta cta-quiet"
                onClick={() => {
                  setFreshFrom(null);
                  act({ type: 'reset' });
                }}
              >
                Play again
              </button>
            </div>
          ) : (
            <div className="demo-chips" role="group" aria-label="Chips">
              {CHIPS.map((def) => (
                <TrayChip
                  key={def.kind}
                  def={def}
                  rem={left}
                  selected={chosen === def.kind}
                  pulse={false}
                  onSelect={(k) => setSelected((s) => (s === k ? null : k))}
                />
              ))}
            </div>
          )}
        </div>
        {left > 0 && (
          <p className="demo-note">
            Go on, it works. Drag a chip, or tap one and then a jar. Sample money.
          </p>
        )}
      </section>
      <DragOverlay dropAnimation={null}>
        {dragging ? (
          <div className="chip-overlay">
            <ChipView def={chipDef(dragging)} state="grabbed" />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
