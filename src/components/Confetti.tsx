import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { CHIPS } from '../logic/config';
import { motion } from '../styles/tokens';

/** Seeded generator from the kit, so renders stay pure and repeatable. */
function confettiPieces(count: number) {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: Math.min(count, motion.confettiMax) }, (_, i) => {
    const size = 10 + Math.round(rnd() * 14);
    return {
      left: rnd() * 100,
      drift: (rnd() - 0.5) * 160,
      fall: 70 + rnd() * 40,
      size,
      squash: 0.35 + rnd() * 0.65,
      rot: Math.round(rnd() * 540) - 270,
      delay: Math.round(rnd() * 260),
      color: CHIPS[i % CHIPS.length]!.bg,
    };
  });
}

/**
 * Chip confetti for the finish (kit row 05): little dashed-ring chips, 60 at most,
 * over 1400ms. The caller skips it under reduced motion.
 */
export function Confetti({ count = motion.confettiMax }: { count?: number }) {
  const pieces = useMemo(() => confettiPieces(count), [count]);
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${Math.round(p.size * p.squash)}px`,
              background: p.color,
              '--drift': `${p.drift}px`,
              '--fall': `${p.fall}vh`,
              '--rot': `${p.rot}deg`,
              animationDelay: `calc(var(--delay-beat) + ${p.delay}ms)`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
