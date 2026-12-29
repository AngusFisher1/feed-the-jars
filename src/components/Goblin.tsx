import { useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { MOOD_TITLES } from '../art/goblinShapes';
import type { GoblinMood, Shape } from '../art/goblinShapes';
import { useOnScreen } from '../hooks/useOnScreen';
import type { Theme } from '../themes';
import { THEME_IDS } from '../themes/ids';
import { useTheme } from '../themes/useTheme';

export type { GoblinMood } from '../art/goblinShapes';

function renderShape(s: Shape, i: number) {
  switch (s.kind) {
    case 'path':
      return (
        <path
          key={i}
          d={s.d}
          fill={s.fill ?? 'none'}
          stroke={s.stroke}
          strokeWidth={s.width}
          strokeLinecap={s.stroke ? 'round' : undefined}
          strokeLinejoin={s.join}
          opacity={s.opacity}
        />
      );
    case 'circle':
      return (
        <circle
          key={i}
          cx={s.cx}
          cy={s.cy}
          r={s.r}
          fill={s.fill}
          stroke={s.stroke}
          strokeWidth={s.width}
          strokeDasharray={s.dash}
          opacity={s.opacity}
        />
      );
    case 'ellipse':
      return <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={s.fill} />;
    case 'text':
      return (
        <text
          key={i}
          x={s.x}
          y={s.y}
          fontFamily="var(--font-body)"
          fontWeight={700}
          fontSize={s.size}
          fill={s.fill}
        >
          {s.text}
        </text>
      );
  }
}

/** Wrap each run of shapes that moves together. Pupils sit inside the eyes, so a blink takes both. */
function renderParts(shapes: Shape[]): ReactNode[] {
  const out: ReactNode[] = [];
  let i = 0;
  const run = (match: (s: Shape) => boolean) => {
    const from = i;
    while (i < shapes.length && match(shapes[i]!)) i++;
    return shapes.slice(from, i);
  };
  while (i < shapes.length) {
    const key = i;
    const name = shapes[i]!.part;
    if (name === 'ears') {
      out.push(
        <g key={key} className="part-ears">
          {run((s) => s.part === 'ears').map(renderShape)}
        </g>,
      );
    } else if (name) {
      const eyes = run((s) => s.part === 'eyes' || s.part === 'pupils');
      const inside: ReactNode[] = [];
      for (let k = 0; k < eyes.length;) {
        const same = eyes[k]!.part;
        const from = k;
        while (k < eyes.length && eyes[k]!.part === same) k++;
        const drawn = eyes.slice(from, k).map(renderShape);
        inside.push(
          same === 'pupils' ? (
            <g key={from} className="part-pupils">
              {drawn}
            </g>
          ) : (
            <g key={from}>{drawn}</g>
          ),
        );
      }
      out.push(
        <g key={key} className="part-eyes">
          {inside}
        </g>,
      );
    } else {
      out.push(<g key={key}>{run((s) => !s.part).map(renderShape)}</g>);
    }
  }
  return out;
}

interface GoblinProps {
  mood: GoblinMood;
  size?: number;
  /** Hide from assistive tech when nearby text already says what the goblin feels. */
  decorative?: boolean;
  className?: string;
  /** Draw this theme's character instead of the active one (the theme picker). */
  theme?: Theme;
}

/**
 * The Budget Goblin, or the active theme's character, drawn inline. Changing `mood` remounts the face, which plays a
 * quick squash. It blinks and twitches now and then while it's on screen, and its pupils follow a
 * dragged chip (see useWatchChip).
 */
export function Goblin({ mood, size = 120, decorative = false, className, theme }: GoblinProps) {
  const active = useTheme();
  const character = theme ?? active;
  const ref = useRef<SVGSVGElement>(null);
  const onScreen = useOnScreen(ref, `${character.id}-${mood}`);
  return (
    <svg
      ref={ref}
      data-mood={mood}
      data-idle={(onScreen && size >= 60) || undefined}
      style={{ '--offset': THEME_IDS.indexOf(character.id) } as CSSProperties}
      key={`${character.id}-${mood}`}
      className={`goblin-svg${className ? ` ${className}` : ''}`}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role={decorative ? undefined : 'img'}
      aria-label={
        decorative
          ? undefined
          : `${character.name} the ${character.noun}, ${MOOD_TITLES[mood].toLowerCase()}`
      }
      aria-hidden={decorative ? true : undefined}
      overflow="visible"
    >
      {renderParts(character.shapes(mood))}
    </svg>
  );
}

/** A character inside a bigger drawing, standing with its feet at `y` and centered on `x`. */
export function Character({
  shapes,
  x,
  y,
  size,
  flip = false,
}: {
  shapes: Shape[];
  x: number;
  y: number;
  size: number;
  flip?: boolean;
}) {
  const k = size / 120;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k}) translate(-60 -118)`}>
      <g className="character">{renderParts(shapes)}</g>
    </g>
  );
}

export type BubbleStyle = 'normal' | 'shout' | 'whisper' | 'thought';

/** Speech bubble styles from row 04: normal, shout (big moments), whisper (hints), thought (idle). */
export function Bubble({
  variant,
  children,
  live = false,
}: {
  variant: BubbleStyle;
  children: ReactNode;
  live?: boolean;
}) {
  return (
    <p className={`bubble bubble-${variant}`} aria-live={live ? 'polite' : undefined}>
      {children}
      {variant === 'thought' && (
        <>
          <span className="thought-dot thought-dot-1" aria-hidden="true" />
          <span className="thought-dot thought-dot-2" aria-hidden="true" />
        </>
      )}
    </p>
  );
}

export function GoblinPanel({
  mood,
  bubble,
  text,
}: {
  mood: GoblinMood;
  bubble: BubbleStyle;
  text: string;
}) {
  const { name } = useTheme();
  return (
    <section className="panel goblin" aria-label={name}>
      <Goblin mood={mood} size={104} className="goblin-face" />
      <div className="goblin-talk">
        <div className="eyebrow">{name} says</div>
        <Bubble variant={bubble} live>
          {text}
        </Bubble>
      </div>
    </section>
  );
}
