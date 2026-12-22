import {
  DndContext,
  DragOverlay,
  PointerSensor,
  rectIntersection,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { CollisionDetection, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useEffect, useRef, useState } from 'react';
import { playClink, playUndo, playWin } from '../audio';
import type { Update } from '../hooks/useSavedState';
import { useIdle } from '../hooks/useIdle';
import { usePhone, useReducedMotion } from '../hooks/useReducedMotion';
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
import type { GameState } from '../logic/game';
import { describeActivity, logChips, memberName, stamp, undoActivity } from '../logic/activity';
import type { ChipActivity } from '../logic/activity';
import { mergePaydays } from '../logic/paydays';
import { HistoryDialog } from './History';
import { formatCents } from '../logic/money';
import { react, standingAdvice } from '../logic/reactions';
import type { DropEvent, Reaction } from '../logic/reactions';
import { toTenths } from '../logic/share';
import type { SharedSplit } from '../logic/share';
import { BADGES, awardBadges, closestLocked, earnedNow } from '../logic/badges';
import type { BadgeId, CheckIn } from '../logic/badges';
import { savingsToBills } from '../logic/badges';
import { periodOf, streakState, toDay } from '../logic/streaks';
import type { SavedData } from '../logic/storage';
import { ChipView, TrayChip } from './Chip';
import { Celebration } from './Celebration';
import { GoblinPanel } from './Goblin';
import { Jar } from './Jar';
import { Meter } from './Meter';
import { TOUR_JAR, Onboarding } from './Onboarding';
import type { TourStep } from './Onboarding';
import type { Account } from '../sync/useAccount';
import { ProgressDialog, SettingsDialog } from './Panels';
import { ShareSheet } from './ShareCard';
import { SplitBar } from './SplitBar';
import { ThemePicker } from './ThemePicker';
import { useTheme } from '../themes/useTheme';

const BADGE_TITLES = Object.fromEntries(BADGES.map((b) => [b.id, b.title])) as Record<
  BadgeId,
  string
>;

/** On phones the chips sit over the page. Letting go there cancels, even with a jar underneath. */
const overJars: CollisionDetection = (args) => {
  const tray = document.querySelector('.chip-tray')?.getBoundingClientRect();
  const at = args.pointerCoordinates;
  return tray &&
    at &&
    at.y >= tray.top &&
    at.y <= tray.bottom &&
    at.x >= tray.left &&
    at.x <= tray.right
    ? []
    : rectIntersection(args);
};

interface Props {
  data: SavedData;
  update: Update;
  account: Account;
  onEditSetup: () => void;
}

export function Game({ data, update, account, onEditSetup }: Props) {
  const { setup, game, activePool: pool, sound } = data;
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const phone = usePhone();
  const [selected, setSelected] = useState<ChipKind | null>(null);
  const [dragKind, setDragKind] = useState<ChipKind | null>(null);
  const [bounceFrom, setBounceFrom] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState<{
    poolName: string;
    split: SharedSplit;
    newBadges: BadgeId[];
  } | null>(null);
  const [shareSplit, setShareSplit] = useState<SharedSplit | null>(null);
  const [panel, setPanel] = useState<'settings' | 'progress' | 'history' | 'themes' | null>(null);
  const [tour, setTour] = useState<TourStep | 0>(data.onboardingSeen ? 0 : 1);
  const [tourChip, setTourChip] = useState<ChipKind>('100');
  const [unseenBadges, setUnseenBadges] = useState<BadgeId[]>([]);
  const [now] = useState(() => new Date());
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

  // Paydays: two-week periods from a known payday (today, until one is set or checked in).
  const today = toDay(now);
  const anchor = data.paydayAnchor ?? today;
  const current = periodOf(now, anchor);
  const checkedPeriods = data.checkIns.map((c) => c.period);
  const streak = streakState(checkedPeriods, current);
  const closest = closestLocked({ game, setup, pool, history: data.checkIns, streak }, data.badges);

  const ownChips = game.pools[pool].filter((c) => c.source !== 'mirror');
  const lastOwn = ownChips.reduce<(typeof ownChips)[number] | null>(
    (m, c) => (!m || c.id > m.id ? c : m),
    null,
  );
  // Derive the character's reaction from state. react() returns the previous object when
  // nothing relevant changed, so this only sets state when there is something new to say.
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
    Math.random,
    theme,
  );
  if (nextReaction !== reaction) {
    setReaction(nextReaction);
    if (nextReaction.advice) setAdvice(nextReaction.advice);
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

  /** The new game plus a line in the activity log. */
  function moved(d: SavedData, after: GameState, kind: ChipActivity['kind'], jar: JarId | null) {
    const entry = stamp(d.sync?.userId ?? null);
    return {
      game: after,
      activity: logChips(d.activity, d.game, after, { ...entry, kind, pool, jar }),
    };
  }

  function undoEntry(id: string) {
    setBounceFrom(null);
    setLastDrop(null);
    update((d) => undoActivity(d, id) ?? d);
    if (sound) playUndo();
  }

  function place(jar: JarId, kind: ChipKind) {
    const before = remaining(game, setup, pool);
    const next = addChip(game, setup, pool, jar, kind);
    if (next === game) return;
    const after = remaining(next, setup, pool);
    const target = jarTarget(jar, summary.total);
    setAdvice(standingAdvice(advice, lastDrop));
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
    if (selected && !isChipEnabled(selected, after)) setSelected(null);
    if (tour === 1 || tour === 2) setTour(3);

    // A finished pool checks in this payday (once per payday, whichever pool finishes first).
    const finished = before > 0 && after === 0;
    const nextSummary = summarize(next, setup, pool);
    const checkIns: CheckIn[] =
      finished && !streak.checkedInThisPeriod
        ? [
            ...data.checkIns,
            {
              period: current,
              day: today,
              pool,
              savingsToBills: savingsToBills(nextSummary.jars.savings, nextSummary.jars.bills),
            },
          ]
        : data.checkIns;
    const nextStreak = streakState(
      checkIns.map((c) => c.period),
      current,
    );
    const { earned, fresh } = awardBadges(
      data.badges,
      earnedNow({ game: next, setup, pool, history: checkIns, streak: nextStreak }),
      current,
      today,
    );
    update((d) => ({
      ...d,
      // Someone else's chip may have synced in since this render; place on top of it.
      ...moved(d, d.game === game ? next : addChip(d.game, d.setup, pool, jar, kind), 'add', jar),
      paydays: finished
        ? mergePaydays(
            d.paydays,
            [
              {
                day: today,
                at: Date.now(),
                pool,
                total: nextSummary.total,
                jars: nextSummary.jars,
              },
            ],
            d.paydayAnchor ?? today,
          )
        : d.paydays,
      checkIns,
      badges: earned,
      paydayAnchor: d.paydayAnchor ?? (finished ? today : null),
    }));

    if (finished) {
      setCelebrate({
        poolName: poolLabel(setup, pool),
        split: toTenths(nextSummary.jars, nextSummary.total),
        newBadges: [...unseenBadges, ...fresh],
      });
      setUnseenBadges([]);
      if (sound) playWin();
    } else {
      if (fresh.length > 0) {
        setUnseenBadges((u) => [...u, ...fresh]);
        flash(`Badge unlocked: ${fresh.map((id) => BADGE_TITLES[id]).join(', ')}`);
      }
      if (sound) playClink();
    }
  }

  function endTour() {
    setTour(0);
    update((d) => ({ ...d, onboardingSeen: true }));
  }

  function selectChip(k: ChipKind) {
    setSelected((s) => (s === k ? null : k));
    if (tour === 1) {
      setTourChip(k);
      setTour(2);
    }
  }

  function undo(jar: JarId) {
    const next = undoJar(game, pool, jar);
    if (next === game) return;
    setBounceFrom(null);
    setLastDrop(null);
    update((d) => ({ ...d, ...moved(d, undoJar(d.game, pool, jar), 'take', jar) }));
    if (sound) playUndo();
  }

  function dump() {
    setBounceFrom(null);
    setLastDrop(null);
    setSelected(null);
    update((d) => ({ ...d, ...moved(d, resetPool(d.game, pool), 'dump', null) }));
    if (sound) playUndo();
  }

  function switchPool(p: PoolId) {
    setSelected(null);
    setBounceFrom(null);
    setLastDrop(null);
    update((d) => ({ ...d, activePool: p }));
  }

  function onDragStart(e: DragStartEvent) {
    const kind = (e.active.data.current?.kind as ChipKind | undefined) ?? null;
    setDragKind(kind);
    if (kind && tour === 1) {
      setTourChip(kind);
      setTour(2);
    }
  }

  function onDragEnd(e: DragEndEvent) {
    const kind = e.active.data.current?.kind as ChipKind | undefined;
    setDragKind(null);
    if (kind && e.over && (JAR_IDS as readonly string[]).includes(String(e.over.id))) {
      place(e.over.id as JarId, kind);
    }
  }

  const others = account.household?.others ?? [];
  function nameOf(by: string | null): string {
    if (by === null || by === data.sync?.userId) return 'You';
    const them = others.find((o) => o.id === by);
    return them ? memberName(them.email, setup) : 'Someone else';
  }
  const [firstIn] = account.incoming;
  const incomingText =
    firstIn &&
    `${nameOf(firstIn.by)} ${describeActivity(firstIn, setup)}` +
      (account.incoming.length > 1 ? `, and ${account.incoming.length - 1} more` : '');

  const selectedValue = selected ? chipValue(selected, rem) : 0;
  const canAdd = selected !== null && isChipEnabled(selected, rem) && selectedValue > 0;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={overJars}
      // Pinned chips start at the screen edge, which would scroll the page on every drag.
      autoScroll={!phone}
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
              Drag chips into jars, or tap a chip, then a jar. Every dollar needs a job before{' '}
              {theme.calm}.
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
                  onSelect={selectChip}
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
              guide={tour === 2 && jar.id === TOUR_JAR}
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
              onClick={() => setShareSplit(toTenths(summary.jars, summary.total))}
              disabled={summary.allocated === 0}
            >
              Share my split
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setPanel('progress')}>
              Trophies
              {streak.count > 0 && <span className="btn-count">{streak.count}</span>}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setPanel('history')}>
              History
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setPanel('themes')}>
              Themes
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setPanel('settings')}>
              Settings
            </button>
          </div>
        </footer>

        <div className="toast" role="status" aria-live="polite">
          {toast ?? incomingText}
        </div>
      </main>

      {tour !== 0 && (
        <Onboarding
          step={tour}
          chip={tourChip}
          line={nextReaction.line}
          onSkip={endTour}
          onDone={endTour}
        />
      )}
      {celebrate && (
        <Celebration
          {...celebrate}
          reducedMotion={reducedMotion}
          onShare={() => setShareSplit(celebrate.split)}
          onDone={() => setCelebrate(null)}
        />
      )}
      {shareSplit && <ShareSheet split={shareSplit} onClose={() => setShareSplit(null)} />}
      {panel === 'settings' && (
        <SettingsDialog
          account={account}
          sound={sound}
          anchor={data.paydayAnchor}
          streak={streak}
          onSound={(on) => update((d) => ({ ...d, sound: on }))}
          onAnchor={(day) => update((d) => ({ ...d, paydayAnchor: day }))}
          onReplayTour={() => {
            setPanel(null);
            setTour(1);
          }}
          onEditSetup={() => {
            setPanel(null);
            onEditSetup();
          }}
          onClose={() => setPanel(null)}
        />
      )}
      {panel === 'history' && (
        <HistoryDialog
          data={data}
          pool={pool}
          nameOf={nameOf}
          onUndo={undoEntry}
          onClose={() => setPanel(null)}
        />
      )}
      {panel === 'themes' && (
        <ThemePicker
          value={data.theme}
          onChange={(id) => update((d) => ({ ...d, theme: id }))}
          onClose={() => setPanel(null)}
        />
      )}
      {panel === 'progress' && (
        <ProgressDialog
          streak={streak}
          anchor={data.paydayAnchor}
          checkedPeriods={checkedPeriods}
          current={current}
          earned={data.badges}
          closest={closest}
          onClose={() => setPanel(null)}
        />
      )}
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
