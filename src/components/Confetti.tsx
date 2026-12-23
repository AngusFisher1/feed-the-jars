import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { CHIPS } from '../logic/config';
import { motion } from '../styles/tokens';
import { ClayChip } from './ClayChip';

/** How many chips are still on the table when it's over. */
const STAYING = 7;

/** Seeded generator from the kit, so renders stay pure and repeatable. */
function confettiPieces(count: number) {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: Math.min(count, motion.confettiMax) }, (_, i) => {
    const stays = i < STAYING;
    return {
      stays,
      left: stays ? 4 + ((i * 29) % 88) + rnd() * 6 : 18 + rnd() * 64,
      rest: 6 + Math.round(rnd() * 22),
      drift: (rnd() - 0.5) * (stays ? 180 : 420),
      rise: 200 + rnd() * 330,
      size: [20, 28, 38][Math.floor(rnd() * 3)]!,
      /** Some are seen nearly edge-on. */
      squash: rnd() < 0.3 && !stays ? 0.45 : 1,
      rot: Math.round(rnd() * 540) - 270,
      delay: Math.round(rnd() * 260),
      color: CHIPS[i % CHIPS.length]!.bg,
    };
  });
}

/**
 * The finish (kit row 05): chips jump off the table and fall behind the words, 60 at most, over
 * 1400ms, and a few stay put. `still` skips to the end, for reduced motion.
 */
export function Confetti({
  count = motion.confettiMax,
  still = false,
}: {
  count?: number;
  still?: boolean;
}) {
  const pieces = useMemo(() => confettiPieces(still ? STAYING : count), [count, still]);
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          data-stays={p.stays || undefined}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${Math.round(p.size * 0.72)}px`,
              '--piece': p.color,
              '--rest': `${p.rest}px`,
              '--drift': `${p.drift}px`,
              '--rise': `${p.rise}px`,
              '--rot': `${p.rot}deg`,
              animationDelay: `calc(var(--delay-beat) + ${p.delay}ms * ${still ? 0 : 1})`,
            } as CSSProperties
          }
        >
          <svg viewBox="-18 -10 36 26">
            <g transform={`scale(1 ${p.squash})`}>
              <ClayChip color={p.color} />
            </g>
          </svg>
        </span>
      ))}
    </div>
  );
}
