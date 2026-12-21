import type { ReactNode } from 'react';
import { goblinLabel, goblinShapes } from '../art/goblinShapes';
import type { GoblinMood, Shape } from '../art/goblinShapes';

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

interface GoblinProps {
  mood: GoblinMood;
  size?: number;
  /** Hide from assistive tech when nearby text already says what the goblin feels. */
  decorative?: boolean;
  className?: string;
}

/**
 * The Budget Goblin, drawn inline. Changing `mood` remounts the face, which plays the
 * 160ms swap with a 4px hop (zero under reduced motion).
 */
export function Goblin({ mood, size = 120, decorative = false, className }: GoblinProps) {
  return (
    <svg
      key={mood}
      className={`goblin-svg${className ? ` ${className}` : ''}`}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : goblinLabel(mood)}
      aria-hidden={decorative ? true : undefined}
      overflow="visible"
    >
      {goblinShapes(mood).map(renderShape)}
    </svg>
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
  return (
    <section className="panel goblin" aria-label="The Budget Goblin">
      <Goblin mood={mood} size={104} className="goblin-face" />
      <div className="goblin-talk">
        <div className="eyebrow">The Budget Goblin says</div>
        <Bubble variant={bubble} live>
          {text}
        </Bubble>
      </div>
    </section>
  );
}
