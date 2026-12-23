import { useDraggable } from '@dnd-kit/core';
import type { CSSProperties } from 'react';
import type { ChipDef, ChipKind } from '../logic/config';
import { isChipEnabled } from '../logic/game';
import { formatCents } from '../logic/money';
import { ClayChip } from './ClayChip';

/** Kit row 02. `hover` is also reached through CSS :hover on a tray chip; the rest are set by the game. */
export type ChipState =
  'idle' | 'hover' | 'grabbed' | 'dropping' | 'landed' | 'disabled' | 'selected';

interface ChipViewProps {
  def: ChipDef;
  state?: ChipState;
  /** Pixel diameter. Omit to let CSS size it (86px, 54px on phones). */
  size?: number;
  /** A line under the chip, used by the Rest chip to show what it will grab. */
  sub?: string;
  /** One-shot gold pulse on the Rest chip in the meter's last stage (3 times, then still). */
  pulse?: boolean;
}

export function ChipView({ def, state = 'idle', size, sub, pulse = false }: ChipViewProps) {
  return (
    <span
      className={`chip${pulse ? ' is-pulsing' : ''}`}
      data-state={state}
      data-kind={def.kind}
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
        <ChipFace kind={def.kind} />
        <span className="chip-label">{def.label}</span>
      </span>
      {sub && <span className="chip-sub">{sub}</span>}
    </span>
  );
}

/** What each value has pressed into its middle, so the chips differ without their colors. */
const CENTERS: Record<ChipKind, string> = {
  '1k': 'M50 13Q58 19 68 18Q71 28 80 32Q77 42 84 50Q77 58 80 68Q71 72 68 82Q58 81 50 87Q42 81 32 82Q29 72 20 68Q23 58 16 50Q23 42 20 32Q29 28 32 18Q42 19 50 13Z',
  '500':
    'M50 13Q54 13 57 16L84 43Q91 50 84 57L57 84Q50 91 43 84L16 57Q9 50 16 43L43 16Q46 13 50 13Z',
  '100': 'M50 17A33 33 0 1 1 49.9 17Z',
  '25': 'M31 21H69Q79 21 79 31V69Q79 79 69 79H31Q21 79 21 69V31Q21 21 31 21Z',
  rest: 'M50 17A33 33 0 1 1 49.9 17Z',
};

/** The sunken middle and the light on the rim. The Rest chip has been bitten to check it's real. */
function ChipFace({ kind }: { kind: ChipKind }) {
  return (
    <svg className="chip-face" viewBox="0 0 100 100" aria-hidden="true">
      <path className="chip-dip-light" d={CENTERS[kind]} transform="translate(1.6 2)" />
      <path className="chip-dip" d={CENTERS[kind]} />
      <path className="chip-shine" d="M11 38Q18 18 37 11" />
      {kind === 'rest' && (
        <path
          className="chip-bite"
          d="M69 8Q75 9 76 15Q72 19 67 16Q66 11 69 8ZM80 15Q86 18 86 24Q81 27 77 23Q77 18 80 15ZM89 26Q94 31 92 37Q87 38 84 33Q85 28 89 26Z"
        />
      )}
    </svg>
  );
}

/** A small chip lying down, for keys and clues. Jars draw their own pile of these. */
export function MiniChip({
  def,
  mirror = false,
  solid = false,
}: {
  def: ChipDef;
  /** Half of a Household chip: faded. */
  mirror?: boolean;
  /** Plain white rim: marks the second player's chips in couples mode. */
  solid?: boolean;
}) {
  return (
    <svg
      className={`mini-chip${mirror ? ' is-mirror' : ''}`}
      viewBox="-18 -10 36 26"
      aria-hidden="true"
    >
      <ClayChip color={def.bg} plain={solid} />
    </svg>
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
