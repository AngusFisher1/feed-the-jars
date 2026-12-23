import { useDraggable } from '@dnd-kit/core';
import type { CSSProperties } from 'react';
import type { ChipDef, ChipKind } from '../logic/config';
import { isChipEnabled } from '../logic/game';
import { formatCents } from '../logic/money';

/** Kit row 02. `hover` is also reached through CSS :hover on a tray chip; the rest are set by the game. */
export type ChipState =
  'idle' | 'hover' | 'grabbed' | 'dropping' | 'landed' | 'disabled' | 'selected';

interface ChipViewProps {
  def: ChipDef;
  state?: ChipState;
  /** Pixel diameter. Omit to let CSS size it (86px, 54px on phones). */
  size?: number;
  /** Small second line, used by the Rest chip to show what it will grab. */
  sub?: string;
  /** One-shot gold pulse on the Rest chip in the meter's last stage (3 times, then still). */
  pulse?: boolean;
}

export function ChipView({ def, state = 'idle', size, sub, pulse = false }: ChipViewProps) {
  return (
    <span
      className={`chip${pulse ? ' is-pulsing' : ''}`}
      data-state={state}
      style={
        {
          '--chip-bg': def.bg,
          '--chip-fg': def.fg,
          ...(size ? { '--size': `${size}px` } : {}),
        } as CSSProperties
      }
    >
      {state === 'dropping' && (
        <>
          <span className="chip-ghost chip-ghost-1" aria-hidden="true" />
          <span className="chip-ghost chip-ghost-2" aria-hidden="true" />
        </>
      )}
      {state === 'landed' && (
        <svg className="chip-burst" viewBox="0 0 150 60" aria-hidden="true">
          <path d="M18 50 L6 44 M30 26 L22 14 M75 14 V2 M120 26 L128 14 M132 50 L144 44" />
        </svg>
      )}
      <span className="chip-disc">
        <span className="chip-ring" aria-hidden="true" />
        <span className="chip-label">{def.label}</span>
        {sub && <span className="chip-sub">{sub}</span>}
      </span>
    </span>
  );
}

/** The 18px chip inside a jar. Mirrored Household chips render at 0.55 opacity. */
export function MiniChip({
  def,
  mirror = false,
  fresh = false,
  solid = false,
  title,
}: {
  def: ChipDef;
  /** Solid edge instead of dashed: marks the second player's chips in couples mode. */
  solid?: boolean;
  mirror?: boolean;
  fresh?: boolean;
  title?: string;
}) {
  return (
    <span
      className={`mini-chip${mirror ? ' is-mirror' : ''}${fresh ? ' is-new' : ''}${solid ? ' is-solid' : ''}`}
      style={{ '--chip-bg': def.bg } as CSSProperties}
      title={title}
    />
  );
}

interface TrayChipProps {
  def: ChipDef;
  rem: number;
  selected: boolean;
  pulse: boolean;
  /** Why this chip can't be used right now, when it isn't about how much is left. */
  locked?: string | null;
  onSelect: (kind: ChipKind) => void;
}

/** A draggable chip (mouse + touch via dnd-kit) that is also a tap-to-select button. */
export function TrayChip({ def, rem, selected, pulse, locked = null, onSelect }: TrayChipProps) {
  const enabled = locked === null && isChipEnabled(def.kind, rem);
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: `chip-${def.kind}`,
    data: { kind: def.kind },
    disabled: !enabled,
  });
  const restAmount = formatCents(Math.max(0, rem));
  const name = def.kind === 'rest' ? `Rest chip, ${restAmount}` : `${def.label} chip`;
  const state: ChipState = !enabled ? 'disabled' : selected ? 'selected' : 'idle';
  return (
    <button
      ref={setNodeRef}
      {...listeners}
      type="button"
      className={`chip-btn${isDragging ? ' is-dragging' : ''}`}
      data-chip={def.kind}
      disabled={!enabled}
      aria-pressed={selected}
      aria-label={enabled ? name : `${name}, ${locked ?? 'worth more than what is left'}`}
      onClick={() => onSelect(def.kind)}
    >
      <ChipView
        def={def}
        state={state}
        sub={def.kind === 'rest' ? restAmount : undefined}
        pulse={pulse && enabled}
      />
    </button>
  );
}
