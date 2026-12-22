import type { CSSProperties } from 'react';
import { badgeDef } from '../logic/badges';
import type { BadgeId } from '../logic/badges';

interface MedalProps {
  id: BadgeId;
  size?: number;
  /** locked: dark disc with a padlock (badge row). mystery: dashed "?" slot (trophy shelf). */
  variant?: 'earned' | 'locked' | 'mystery';
  /** Plays the 600ms flip + shine once (new unlocks). */
  unlocking?: boolean;
  /** Dim slightly, for "closest next". */
  faded?: boolean;
}

/** Badge medals from kit rows 06 and 07. Decorative: callers put the name in text. */
export function Medal({
  id,
  size = 84,
  variant = 'earned',
  unlocking = false,
  faded = false,
}: MedalProps) {
  const b = badgeDef(id);
  if (variant === 'locked') {
    return (
      <span className="medal medal-locked" style={{ '--size': `${size}px` } as CSSProperties}>
        <span className="medal-ring" aria-hidden="true" />
        <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
          <rect x="2" y="9" width="14" height="10" rx="2" fill="var(--muted-2)" />
          <path
            d="M5 9 V6 A4 4 0 0 1 13 6 V9"
            stroke="var(--muted-2)"
            strokeWidth="2.5"
            fill="none"
          />
        </svg>
      </span>
    );
  }
  if (variant === 'mystery') {
    return (
      <span className="medal medal-mystery" style={{ '--size': `${size}px` } as CSSProperties}>
        <span aria-hidden="true">?</span>
      </span>
    );
  }
  const glyphScale = b.glyph.length >= 5 ? 0.19 : b.glyph.length === 4 ? 0.215 : 0.286;
  return (
    <span
      className={`medal${unlocking ? ' is-unlocking' : ''}${faded ? ' is-faded' : ''}`}
      style={
        {
          '--size': `${size}px`,
          '--medal-bg': b.bg,
          '--medal-fg': b.fg,
          '--glyph': `${Math.round(size * glyphScale)}px`,
        } as CSSProperties
      }
    >
      <span className="medal-ring" aria-hidden="true" />
      <span className="medal-glyph" aria-hidden="true">
        {b.glyph}
      </span>
    </span>
  );
}
