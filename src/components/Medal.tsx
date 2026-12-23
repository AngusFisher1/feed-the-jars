import { useId } from 'react';
import type { CSSProperties } from 'react';
import { PINS } from '../art/pins';
import type { PinPiece } from '../art/pins';
import type { BadgeId } from '../logic/badges';

interface MedalProps {
  id: BadgeId;
  size?: number;
  /** locked: the pin's own outline, pressed into the shelf. */
  variant?: 'earned' | 'locked';
  /** Drops in and catches the light once (new unlocks). */
  unlocking?: boolean;
  /** Dim slightly, for "closest next". */
  faded?: boolean;
}

const piece = (p: PinPiece, i: number) => (
  <path
    key={i}
    d={p.d}
    fill={p.fill ?? 'none'}
    stroke={p.stroke}
    strokeWidth={p.width}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
/** The same outline, a little larger, in one color. */
const outline = (shape: PinPiece[], className: string, grow: number) =>
  shape.map((p, i) => (
    <path
      key={i}
      className={className}
      d={p.d}
      data-line={!p.fill || undefined}
      strokeWidth={(p.width ?? 0) + grow}
    />
  ));

/** Badges are enamel pins. Decorative: callers put the name in text. */
export function Medal({
  id,
  size = 84,
  variant = 'earned',
  unlocking = false,
  faded = false,
}: MedalProps) {
  const clip = useId();
  const { shape, detail } = PINS[id];
  return (
    <svg
      className={`medal${unlocking ? ' is-unlocking' : ''}${faded ? ' is-faded' : ''}`}
      data-variant={variant}
      style={{ '--size': `${size}px` } as CSSProperties}
      viewBox="-4 -4 108 112"
      aria-hidden="true"
    >
      {variant === 'locked' ? (
        <>
          <g transform="translate(0 2.4)">{outline(shape, 'pin-dent-light', 7)}</g>
          {outline(shape, 'pin-dent', 7)}
        </>
      ) : (
        <>
          <g transform="translate(2 5)">{outline(shape, 'pin-shadow', 7)}</g>
          <g transform="translate(0.8 1.6)">{outline(shape, 'pin-edge-dark', 7)}</g>
          {outline(shape, 'pin-edge', 6)}
          {shape.map(piece)}
          {detail.map(piece)}
          {unlocking && (
            <>
              <clipPath id={clip}>
                {shape.map((p, i) => (
                  <path key={i} d={p.d} />
                ))}
              </clipPath>
              <g clipPath={`url(#${clip})`}>
                <path className="pin-glint" d="M10 -10H34L4 112H-20Z" />
              </g>
            </>
          )}
        </>
      )}
    </svg>
  );
}
