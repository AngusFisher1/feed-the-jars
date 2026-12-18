import { useDroppable } from '@dnd-kit/core';
import type { CSSProperties } from 'react';
import { chipDef } from '../logic/config';
import type { JarDef } from '../logic/config';
import type { ChipEntry } from '../logic/game';
import { formatCents, formatCentsShort } from '../logic/money';

export const MAX_VISIBLE_CHIPS = 35;

interface JarProps {
  jar: JarDef;
  chips: ChipEntry[];
  total: number;
  pctText: string;
  canAdd: boolean;
  canUndo: boolean;
  bounceFrom: number | null;
  onAdd: () => void;
  onUndo: () => void;
}

export function Jar({
  jar,
  chips,
  total,
  pctText,
  canAdd,
  canUndo,
  bounceFrom,
  onAdd,
  onUndo,
}: JarProps) {
  const { setNodeRef, isOver } = useDroppable({ id: jar.id });
  const shown = chips.slice(0, MAX_VISIBLE_CHIPS);
  const hidden = chips.length - shown.length;
  return (
    <section className="jar" aria-label={`${jar.name}: ${formatCents(total)}, ${pctText} of pool`}>
      <header className="jar-head">
        <h3 className="jar-name">{jar.name}</h3>
        <div className="jar-amount">{formatCentsShort(total)}</div>
        <div className="jar-pct">{pctText}</div>
      </header>
      <div className="jar-lid" style={{ background: jar.color }} aria-hidden="true" />
      <div ref={setNodeRef} className={`jar-body${isOver ? ' is-over' : ''}`}>
        {shown.map((c) => (
          <span
            key={c.id}
            className={`mini-chip${c.source === 'mirror' ? ' is-mirror' : ''}${
              bounceFrom !== null && c.id >= bounceFrom ? ' is-new' : ''
            }`}
            style={{ '--chip-bg': chipDef(c.kind).bg } as CSSProperties}
            title={`${formatCents(c.value)}${c.source === 'mirror' ? ' (half of a Household chip)' : ''}`}
          />
        ))}
        {chips.length === 0 && <span className="jar-empty">drop chips here</span>}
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
