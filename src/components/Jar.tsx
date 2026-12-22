import { useDroppable } from '@dnd-kit/core';
import { forwardRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { CHIPS, chipDef } from '../logic/config';
import type { JarDef } from '../logic/config';
import type { ChipEntry } from '../logic/game';
import { formatCents, formatCentsShort } from '../logic/money';
import type { JarStage } from '../logic/progress';
import { MiniChip } from './Chip';

export const MAX_VISIBLE_CHIPS = 35;

interface JarGlassProps {
  jar: JarDef;
  stage: JarStage;
  /** A chip is hovering over the jar (or onboarding is pointing at it). */
  glow?: boolean;
  /** A chip just landed: the jar dips 2px. */
  receiving?: boolean;
  /** Show a chip mid-fall above the lid (static "receiving" frame in /kit). */
  falling?: string;
  children?: ReactNode;
}

/** Lid + glass in every kit state (row 03). Purely visual; the game wraps it with drop handling. */
export const JarGlass = forwardRef<HTMLDivElement, JarGlassProps>(function JarGlass(
  { jar, stage, glow = false, receiving = false, falling, children },
  ref,
) {
  const sparkle = stage === 'full' || stage === 'overflow';
  return (
    <div
      className="jar-glass"
      data-stage={stage}
      data-glow={glow || undefined}
      data-receiving={receiving || undefined}
      style={{ '--lid': jar.color } as CSSProperties}
    >
      <div className="jar-top" aria-hidden="true">
        {falling && (
          <span className="jar-falling" style={{ '--chip-bg': falling } as CSSProperties} />
        )}
        {sparkle && (
          <svg className="jar-sparkle" viewBox="0 0 130 36">
            <path
              d="M22 18 L25 10 L28 18 L36 21 L28 24 L25 32 L22 24 L14 21 Z"
              fill="var(--jar-savings)"
            />
            <path
              d="M100 8 L102 3 L104 8 L109 10 L104 12 L102 17 L100 12 L95 10 Z"
              fill="var(--jar-savings)"
            />
            <path
              d="M112 26 L113.5 22 L115 26 L119 27.5 L115 29 L113.5 33 L112 29 L108 27.5 Z"
              fill="var(--cream)"
            />
          </svg>
        )}
        {stage === 'overflow' && (
          <>
            <span
              className="spill spill-a"
              style={{ '--chip-bg': CHIPS[0]!.bg } as CSSProperties}
            />
            <span
              className="spill spill-b"
              style={{ '--chip-bg': CHIPS[1]!.bg } as CSSProperties}
            />
            <span
              className="spill spill-c"
              style={{ '--chip-bg': CHIPS[3]!.bg } as CSSProperties}
            />
          </>
        )}
      </div>
      <div className="jar-lid" aria-hidden="true" />
      <div ref={ref} className="jar-body">
        {children}
      </div>
      {stage === 'overflow' && (
        <>
          <span
            className="spill spill-d"
            aria-hidden="true"
            style={{ '--chip-bg': CHIPS[2]!.bg } as CSSProperties}
          />
          <span
            className="spill spill-e"
            aria-hidden="true"
            style={{ '--chip-bg': CHIPS[4]!.bg } as CSSProperties}
          />
        </>
      )}
    </div>
  );
});

interface JarProps {
  jar: JarDef;
  chips: ChipEntry[];
  total: number;
  pctText: string;
  stage: JarStage;
  canAdd: boolean;
  canUndo: boolean;
  bounceFrom: number | null;
  receiving: boolean;
  guide: boolean;
  onAdd: () => void;
  onUndo: () => void;
}

export function Jar({
  jar,
  chips,
  total,
  pctText,
  stage,
  canAdd,
  canUndo,
  bounceFrom,
  receiving,
  guide,
  onAdd,
  onUndo,
}: JarProps) {
  const { setNodeRef, isOver } = useDroppable({ id: jar.id });
  const shown = chips.slice(0, MAX_VISIBLE_CHIPS);
  const hidden = chips.length - shown.length;
  return (
    <section
      className="jar"
      data-jar={jar.id}
      aria-label={`${jar.name}: ${formatCents(total)}, ${pctText} of pool`}
    >
      <header className="jar-head">
        <h3 className="jar-name">{jar.name}</h3>
        <div className="jar-amount">{formatCentsShort(total)}</div>
        <div className="jar-pct">
          {pctText}
          <span className="jar-aim">
            <span className="jar-sep"> · </span>aim {jar.target}%
          </span>
        </div>
      </header>
      {/* Tapping the jar is a shortcut for the Add button below, which keyboards and screen readers use. */}
      <div
        className="jar-tap"
        data-can-add={canAdd || undefined}
        onClick={canAdd ? onAdd : undefined}
      >
        <JarGlass
          ref={setNodeRef}
          jar={jar}
          stage={stage}
          glow={isOver || guide}
          receiving={receiving}
        >
          {shown.map((c) => (
            <MiniChip
              key={c.id}
              def={chipDef(c.kind)}
              mirror={c.source === 'mirror'}
              fresh={bounceFrom !== null && c.id >= bounceFrom}
              title={`${formatCents(c.value)}${c.source === 'mirror' ? ' (half of a Household chip)' : ''}`}
            />
          ))}
          {chips.length === 0 && <span className="jar-empty">drop chips here</span>}
        </JarGlass>
      </div>
      <div className="jar-extra">{hidden > 0 ? `+${hidden} more chips` : ''}</div>
      <div className="jar-actions">
        <button
          type="button"
          className="jar-add"
          style={{ background: jar.color }}
          disabled={!canAdd}
          onClick={onAdd}
          aria-label={`Add selected chip to ${jar.name}`}
        >
          Add
        </button>
        <button
          type="button"
          className="jar-undo"
          disabled={!canUndo}
          onClick={onUndo}
          aria-label={`Take last chip out of ${jar.name}`}
        >
          Undo
        </button>
      </div>
    </section>
  );
}
