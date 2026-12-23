import { useEffect, useRef, useState } from 'react';
import { POINTING } from '../art/goblinDrawing';
import { goblinShapes } from '../art/goblinShapes';
import { Character } from '../components/Goblin';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { CHIP_KINDS, JAR_IDS } from '../logic/config';
import type { ChipKind } from '../logic/config';
import { Chip, SceneJar } from './art';

/** A heap of unsorted chips, seeded so it never reshuffles. Back rows first. */
const HEAP: { x: number; y: number; rot: number; kind: ChipKind }[] = [];
{
  let seed = 11;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let row = 0; row < 7; row++) {
    const half = 205 - (6 - row) * 27;
    for (let x = -half; x <= half; x += 34) {
      HEAP.push({
        x: Math.round(250 + x + (rnd() - 0.5) * 14),
        y: Math.round(222 + row * 15 + (rnd() - 0.5) * 7),
        rot: Math.round((rnd() - 0.5) * 46),
        kind: CHIP_KINDS[Math.floor(rnd() * 4)]!,
      });
    }
  }
}

/** Asleep on the job until someone reaches for the button (or, on a phone, scrolls this far). */
export function Ending() {
  const ref = useRef<SVGSVGElement>(null);
  const [up, setUp] = useState(false);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const button = document.querySelector('.last .cta');
    const wake = () => setUp(true);
    const doze = () => setUp(false);
    button?.addEventListener('pointerenter', wake);
    button?.addEventListener('focus', wake);
    button?.addEventListener('pointerleave', doze);
    button?.addEventListener('blur', doze);
    let watcher: IntersectionObserver | undefined;
    if (ref.current && window.matchMedia('(hover: none)').matches) {
      watcher = new IntersectionObserver(([seen]) => setUp(seen!.isIntersecting), {
        rootMargin: '0px 0px -45% 0px',
      });
      watcher.observe(ref.current);
    }
    return () => {
      button?.removeEventListener('pointerenter', wake);
      button?.removeEventListener('focus', wake);
      button?.removeEventListener('pointerleave', doze);
      button?.removeEventListener('blur', doze);
      watcher?.disconnect();
    };
  }, []);
  const awake = up || reducedMotion;
  return (
    <svg ref={ref} className="ending" viewBox="0 0 1200 340" aria-hidden="true">
      <path d="M0 300H1200V340H0Z" fill="#c95f45" />
      {JAR_IDS.map((jar, i) => (
        <SceneJar key={jar} jar={jar} x={560 + i * 84} y={306 + (i % 2) * 8} scale={0.62} />
      ))}
      <ellipse cx={250} cy={322} rx={246} ry={14} fill="#a94a3e" />
      {HEAP.slice(0, 26).map((c, i) => (
        <Chip key={i} {...c} />
      ))}
      <g key={awake ? 'up' : 'down'} className={awake ? 'ending-up' : 'ending-down'}>
        <Character
          shapes={awake ? POINTING : goblinShapes('asleep')}
          x={250}
          y={awake ? 268 : 274}
          size={250}
        />
      </g>
      {HEAP.slice(26).map((c, i) => (
        <Chip key={i} {...c} />
      ))}
      <g className="ending-slide">
        <Chip kind="100" x={330} y={262} rot={20} />
      </g>
    </svg>
  );
}
