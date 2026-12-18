import { useDraggable } from '@dnd-kit/core';
import type { CSSProperties } from 'react';
import type { ChipDef, ChipKind } from '../logic/config';
import { isChipEnabled } from '../logic/game';
import { formatCents } from '../logic/money';

export function ChipFace({ def, rem }: { def: ChipDef; rem: number }) {
  return (
    <span
      className="chip-face"
      style={{ '--chip-bg': def.bg, '--chip-fg': def.fg } as CSSProperties}
    >
      <span className="chip-ring" aria-hidden="true" />
      <span className="chip-label">{def.label}</span>
      <span className="chip-sub">
        {def.kind === 'rest' ? formatCents(Math.max(0, rem)) : 'chip'}
      </span>
    </span>
  );
}

interface TrayChipProps {
  def: ChipDef;
  rem: number;
  selected: boolean;
  onSelect: (kind: ChipKind) => void;
}

/** A draggable chip (mouse + touch via dnd-kit) that is also a tap-to-select button. */
export function TrayChip({ def, rem, selected, onSelect }: TrayChipProps) {
  const enabled = isChipEnabled(def.kind, rem);
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: `chip-${def.kind}`,
    data: { kind: def.kind },
    disabled: !enabled,
  });
  const name =
    def.kind === 'rest' ? `Rest chip, ${formatCents(Math.max(0, rem))}` : `${def.label} chip`;
  return (
    <button
      ref={setNodeRef}
      {...listeners}
      type="button"
      className={`chip-btn${selected ? ' is-selected' : ''}${isDragging ? ' is-dragging' : ''}`}
      disabled={!enabled}
      aria-pressed={selected}
      aria-label={enabled ? name : `${name}, worth more than what is left`}
      onClick={() => onSelect(def.kind)}
    >
      <ChipFace def={def} rem={rem} />
    </button>
  );
}
