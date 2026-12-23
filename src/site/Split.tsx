import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { JarGlass } from '../components/Jar';
import { CHIPS, JARS } from '../logic/config';
import type { ChipKind, JarId } from '../logic/config';
import { pileUp } from '../logic/pile';

/** A sample $5,000 payday, in whole dollars. */
const SAMPLE: Record<JarId, number> = {
  housing: 1500,
  groceries: 550,
  cars: 400,
  bills: 600,
  debt: 500,
  savings: 800,
  fun: 450,
  cats: 200,
};
const TOTAL = Object.values(SAMPLE).reduce((a, b) => a + b, 0);
/** The biggest share fills its jar. The rest are drawn to the same scale. */
const FULL = Math.max(...Object.values(SAMPLE)) * 100;

function chipsFor(jar: JarId) {
  const out: { id: number; kind: ChipKind; value: number }[] = [];
  let left = SAMPLE[jar] * 100;
  for (const { kind, value } of CHIPS) {
    while (value && left >= value) {
      out.push({ id: out.length, kind, value });
      left -= value;
    }
  }
  return out;
}

/** The pile, poured into the jars it was meant for. Plays once, the first time it's in view. */
export function Split() {
  const ref = useRef<HTMLElement>(null);
  const [pour, setPour] = useState<'waiting' | 'pouring' | 'done'>('done');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let first = true;
    const watcher = new IntersectionObserver(
      ([seen]) => {
        if (seen!.isIntersecting) {
          if (!first) setPour('pouring');
          watcher.disconnect();
        } else if (first) {
          setPour('waiting');
        }
        first = false;
      },
      { threshold: 0.35 },
    );
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);
  return (
    <figure className="split" ref={ref} data-pour={pour}>
      <ul>
        {JARS.map((j, i) => (
          <li key={j.id} style={{ '--i': i } as CSSProperties}>
            <JarGlass
              jar={j}
              stage="q2"
              pieces={pileUp(chipsFor(j.id), FULL, false).pieces}
              look={() => ({ fresh: pour === 'pouring' })}
            />
            <span>{j.name}</span>
            <b>${SAMPLE[j.id].toLocaleString('en-US')}</b>
          </li>
        ))}
      </ul>
      <figcaption>
        <span>
          A sample ${TOTAL.toLocaleString('en-US')} payday. Every dollar is somewhere on purpose,
          even the cats'.
        </span>
        <span className="split-empty">
          <svg viewBox="0 0 120 34" preserveAspectRatio="none" aria-hidden="true">
            <path d="M8 19Q22 6 62 8Q108 8 113 19Q110 31 58 30Q14 30 8 19Z" />
          </svg>
          Left in the pile: <b>$0.00</b>
        </span>
      </figcaption>
    </figure>
  );
}
