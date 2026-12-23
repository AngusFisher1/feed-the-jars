import { useDroppable } from '@dnd-kit/core';
import { useId } from 'react';
import type { CSSProperties, Ref } from 'react';
import { JarBehind, JarFront } from '../art/JarPicture';
import { chipDef } from '../logic/config';
import type { ChipKind, JarDef } from '../logic/config';
import type { ChipEntry } from '../logic/game';
import { formatCents, formatCentsShort } from '../logic/money';
import { pileUp } from '../logic/pile';
import type { Piece } from '../logic/pile';
import type { JarStage } from '../logic/progress';
import { ClayChip } from './ClayChip';

export const GLASS =
  'M38 34V47C38 55 17 56 17 72V168C17 180 24 185 34 185H106C116 185 123 180 123 168V72C123 56 102 55 102 47V34';

/** How one chip looks in the pile. */
export interface ChipLook {
  /** Faded: half of a Household chip. */
  mirror?: boolean;
  /** Plain rim: the second player's chip. */
  plain?: boolean;
  /** Just dropped: falls in and settles. */
  fresh?: boolean;
  title?: string;
}

interface JarGlassProps<T extends ChipLike> {
  jar: JarDef;
  stage: JarStage;
  pieces: Piece<T>[];
  look?: (chip: T) => ChipLook;
  /** The budget is finished, so the lid goes on. */
  closed?: boolean;
  /** A chip is hovering over the jar (or onboarding is pointing at it). */
  glow?: boolean;
  /** A chip just landed: the jar dips 2px. */
  receiving?: boolean;
  /** The box that takes drops. */
  dropRef?: Ref<HTMLDivElement>;
}

type ChipLike = { kind: ChipKind };

/** The mason jar in every kit state (row 03). Purely visual; the game wraps it with drop handling. */
export function JarGlass<T extends ChipLike>({
  jar,
  stage,
  pieces,
  look,
  closed = false,
  glow = false,
  receiving = false,
  dropRef,
}: JarGlassProps<T>) {
  const clip = useId();
  const full = stage === 'full' || stage === 'overflow';
  return (
    <div
      className="jar-glass"
      data-stage={stage}
      data-glow={glow || undefined}
      data-receiving={receiving || undefined}
      data-closed={closed || undefined}
      style={{ '--lid': jar.color } as CSSProperties}
    >
      <div ref={dropRef} className="jar-body">
        <svg className="jar-art" viewBox="0 -14 140 208" aria-hidden="true">
          <ellipse className="jar-shadow" cx={70} cy={187} rx={62} ry={6} />
          {!closed && (
            <g className="jar-lid-off" transform="translate(121 158) rotate(12)">
              <circle className="lid-side" r={28} />
              <circle className="lid-top" cx={-2} cy={1.5} r={26} />
              <circle className="lid-light" cx={-2} cy={1.5} r={19.6} />
              <circle className="lid-top" cx={-1} cy={0.5} r={17.6} />
            </g>
          )}
          <JarBehind jar={jar.id} />
          <path className="jar-halo" d={`${GLASS}Z`} />
          <path className="jar-inside" d={`${GLASS}Z`} />
          {pieces.map(({ chip, slot, key }, n) => {
            const l = look?.(chip) ?? {};
            return (
              <g key={key} transform={`translate(${slot.x} ${slot.y}) rotate(${slot.rot})`}>
                <g
                  className={l.fresh ? 'pile-new' : undefined}
                  style={l.fresh ? ({ '--n': n } as CSSProperties) : undefined}
                  opacity={l.mirror ? 0.55 : undefined}
                >
                  {l.title && <title>{l.title}</title>}
                  <ClayChip color={chipDef(chip.kind).bg} plain={l.plain} />
                </g>
              </g>
            );
          })}
          <path className="jar-floor" d="M24 185H116L119 178H21Z" />
          {full && (
            <>
              <clipPath id={clip}>
                <path d={`${GLASS}Z`} />
              </clipPath>
              <g clipPath={`url(#${clip})`}>
                <path className="jar-shine" d="M60 20H86L40 200H14Z" />
              </g>
            </>
          )}
          <path className="jar-edge" d={GLASS} />
          <path className="jar-edge jar-thread" d="M38 39.5H102M38 45.5H102" />
          <path className="jar-light" d="M27 80C26 100 26 130 27 150" />
          <path className="jar-light jar-light-small" d="M113 78V108" />
          <path className="jar-edge jar-rim" d="M38 34H102" />
          <JarFront jar={jar.id} />
        </svg>
        {closed && <span className="jar-lid" aria-hidden="true" />}
      </div>
    </div>
  );
}

interface JarProps {
  jar: JarDef;
  chips: ChipEntry[];
  total: number;
  pctText: string;
  /** The soft target in cents, which is a full jar. */
  target: number;
  stage: JarStage;
  canAdd: boolean;
  canUndo: boolean;
  bounceFrom: number | null;
  receiving: boolean;
  /** Every dollar has a job. */
  closed: boolean;
  guide: boolean;
  onAdd: () => void;
  onUndo: () => void;
}

export function Jar({
  jar,
  chips,
  total,
  pctText,
  target,
  stage,
  canAdd,
  canUndo,
  bounceFrom,
  receiving,
  closed,
  guide,
  onAdd,
  onUndo,
}: JarProps) {
  const { setNodeRef, isOver } = useDroppable({ id: jar.id });
  const { pieces } = pileUp(chips, target, stage === 'overflow');
  const look = (c: ChipEntry): ChipLook => ({
    mirror: c.source === 'mirror',
    fresh: bounceFrom !== null && c.id >= bounceFrom,
    title: `${formatCents(c.value)}${c.source === 'mirror' ? ' (half of a Household chip)' : ''}`,
  });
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
          dropRef={setNodeRef}
          jar={jar}
          stage={stage}
          pieces={pieces}
          look={look}
          closed={closed}
          glow={isOver || guide}
          receiving={receiving}
        />
      </div>
      <div className="jar-extra" />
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
