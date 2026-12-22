import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ChipKind, JarId } from '../logic/config';
import { Goblin } from './Goblin';

export type TourStep = 1 | 2 | 3;

/** The jar the dotted path points at. Any jar counts. */
export const TOUR_JAR: JarId = 'groceries';
export const TOUR_CHIP: ChipKind = '100';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function measure(selector: string): Box | null {
  const el = document.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

/** Keep fixed-position boxes for the spotlighted chip and target jar as the page moves. */
function useBoxes(chip: ChipKind) {
  const [boxes, setBoxes] = useState<{ chip: Box | null; jar: Box | null }>({
    chip: null,
    jar: null,
  });
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        setBoxes({
          chip: measure(`[data-chip="${chip}"]`),
          jar: measure(`[data-jar="${TOUR_JAR}"] .jar-body`),
        }),
      );
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [chip]);
  return boxes;
}

const px = (n: number) => `${Math.round(n)}px`;

interface OnboardingProps {
  step: TourStep;
  /** The chip the player picked up (step 2 draws the path from it). */
  chip: ChipKind;
  /** The goblin's first reaction, shown on step 3. */
  line: string;
  onSkip: () => void;
  onDone: () => void;
}

/**
 * First-play tour (kit row 10): spotlight a chip, show the drag path to a glowing jar,
 * confirm after the first drop. Skip is always visible. It never blocks the board.
 */
export function Onboarding({ step, chip, line, onSkip, onDone }: OnboardingProps) {
  const { chip: c, jar: j } = useBoxes(step === 1 ? TOUR_CHIP : chip);
  const keepGoing = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (step === 1) document.querySelector<HTMLElement>(`[data-chip="${TOUR_CHIP}"]`)?.focus();
    if (step === 3) keepGoing.current?.focus();
  }, [step]);

  const instructions = {
    1: 'Tour, step 1 of 3: grab a chip. Drag it, or press Enter to pick it up.',
    2: 'Step 2 of 3: drop it in a jar. Drag it onto any jar, or use a jar’s Add button.',
    3: `Step 3 of 3: first win. ${line}`,
  }[step];

  return (
    <div className="tour" data-step={step}>
      <p className="visually-hidden" role="status" aria-live="polite">
        {instructions}
      </p>

      {step === 1 && c && (
        <>
          <div
            className="tour-spot"
            style={{
              left: px(c.x - 6),
              top: px(c.y - 6),
              width: px(c.w + 12),
              height: px(c.h + 12),
            }}
          />
          <svg
            className="tour-hand"
            width="40"
            height="44"
            viewBox="0 0 40 44"
            aria-hidden="true"
            style={{ left: px(c.x + c.w * 0.55), top: px(c.y + c.h * 0.75) }}
          >
            <path
              d="M10 4 V26 L4 22 Q1 21 2 25 L12 40 H30 L34 22 Q34 18 30 18 H26 V14 Q26 11 23 11 Q20 11 20 14 V12 Q20 9 17 9 Q14 9 14 12 V4 Q14 1 12 1 Q10 1 10 4 Z"
              fill="var(--cream)"
              stroke="#1d1d1d"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <div
            className="tour-label"
            aria-hidden="true"
            style={
              // Chips pinned to the bottom of a phone leave no room below, so go above.
              c.y > window.innerHeight * 0.7
                ? { left: px(Math.min(c.x, window.innerWidth - 180)), top: px(c.y - 64) }
                : { left: px(c.x + c.w + 30), top: px(c.y + c.h * 0.85) }
            }
          >
            Grab a chip
          </div>
        </>
      )}

      {step === 2 && c && j && (
        <>
          <svg className="tour-path" aria-hidden="true">
            {(() => {
              const sx = c.x + c.w / 2;
              const sy = c.y > j.y + j.h ? c.y : c.y + c.h;
              const ex = j.x + j.w / 2;
              const ey = j.y + 10;
              const d = `M${sx} ${sy} Q${sx - 4} ${(sy + ey) / 2 + 40} ${ex} ${ey}`;
              const angle = Math.atan2(ey - ((sy + ey) / 2 + 40), ex - (sx - 4));
              const head = (a: number) =>
                `${ex - 14 * Math.cos(angle + a)} ${ey - 14 * Math.sin(angle + a)}`;
              return (
                <>
                  <path d={d} className="tour-dash" />
                  <path d={`M${head(0.5)} L${ex} ${ey} L${head(-0.5)}`} className="tour-arrow" />
                </>
              );
            })()}
          </svg>
          <div
            className="tour-label"
            aria-hidden="true"
            style={{
              left: px(Math.min(j.x + j.w / 2 + 24, window.innerWidth - 200)),
              top: px(j.y - 58),
            }}
          >
            Drop it in a jar
          </div>
        </>
      )}

      {step === 3 && (
        <div className="tour-win" style={{ '--top': j ? px(j.y - 40) : '40%' } as CSSProperties}>
          <div className="tour-win-row">
            <Goblin mood="impressed" size={72} decorative />
            <p className="bubble bubble-normal">{line}</p>
          </div>
          <button ref={keepGoing} type="button" className="btn btn-primary" onClick={onDone}>
            Keep going
          </button>
        </div>
      )}

      <button type="button" className="tour-skip" onClick={onSkip}>
        Skip tour
      </button>
    </div>
  );
}
