import { useMemo } from 'react';
import type { CSSProperties } from 'react';
import { JARS } from '../logic/config';

/** A small one-shot burst. Render with a new `key` to fire again. Caller skips it under reduced motion. */
export function Confetti({ count = 36 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        // Deterministic spread so renders stay pure.
        const angle = (i / count) * Math.PI * 2;
        const dist = 120 + ((i * 37) % 90);
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 60,
          r: (i * 53) % 360,
          color: JARS[i % JARS.length]!.color,
          delay: (i % 6) * 18,
        };
      }),
    [count],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={
            {
              '--x': `${p.x}px`,
              '--y': `${p.y}px`,
              '--r': `${p.r}deg`,
              background: p.color,
              animationDelay: `${p.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
