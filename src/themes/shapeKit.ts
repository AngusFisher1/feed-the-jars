import type { GoblinMood, Shape } from '../art/goblinShapes';

/** Small helpers shared by the theme characters. Every shape stays in the 120 x 120 space. */
export const line = (d: string, color: string, width = 3.5): Shape => ({
  kind: 'path',
  d,
  stroke: color,
  width,
});
export const fill = (d: string, color: string, opacity?: number): Shape => ({
  kind: 'path',
  d,
  fill: color,
  opacity,
});
export const dot = (cx: number, cy: number, r: number, color: string, opacity?: number): Shape => ({
  kind: 'circle',
  cx,
  cy,
  r,
  fill: color,
  opacity,
});
export const oval = (cx: number, cy: number, rx: number, ry: number, color: string): Shape => ({
  kind: 'ellipse',
  cx,
  cy,
  rx,
  ry,
  fill: color,
});
export const zs = (x: number, y: number, color: string): Shape[] => [
  { kind: 'text', x, y, size: 17, text: 'Z', fill: color },
  { kind: 'text', x: x + 12, y: y - 13, size: 12, text: 'z', fill: color },
];
export const star = (cx: number, cy: number, color: string, ink: string): Shape => ({
  kind: 'path',
  d: `M${cx} ${cy - 11} L${cx + 3} ${cy - 4} L${cx + 10} ${cy - 3} L${cx + 5} ${cy + 2} L${cx + 6} ${cy + 9} L${cx} ${cy + 5} L${cx - 6} ${cy + 9} L${cx - 5} ${cy + 2} L${cx - 10} ${cy - 3} L${cx - 3} ${cy - 4} Z`,
  fill: color,
  stroke: ink,
  width: 2,
  join: 'round',
});

export interface CharacterColors {
  body: string;
  belly: string;
  ears: string;
  brows: string;
  tears: string;
  blush: string;
  eye: string;
  pupil: string;
  tongue: string;
  knuckle: string;
}

export interface FaceLayout {
  /** Eye centers. They never move between moods. */
  lx: number;
  rx: number;
  ey: number;
  /** Mouth center line. */
  my: number;
  /** Resting eye radius. */
  r: number;
  /** Fill behind half-closed eyelids. */
  lid: string;
  gold: string;
}

export type Faces = Record<GoblinMood, Shape[]>;

/** The family's shared expressions, placed on one character's face. */
export function baseFaces(c: CharacterColors, f: FaceLayout): Faces {
  const { lx, rx, ey, my, r } = f;
  const ink = c.pupil;
  const both = (fn: (x: number, side: 1 | -1) => Shape) => [fn(lx, -1), fn(rx, 1)];
  const eyes = (size: number) => both((x) => dot(x, ey, size, c.eye));
  const pupils = (size: number, dx = 0, dy = 0) => both((x) => dot(x + dx, ey + dy, size, ink));
  const happy = both((x) => line(`M${x - 9} ${ey + 2} Q${x} ${ey - 10} ${x + 9} ${ey + 2}`, ink));
  const grin = [
    fill(`M46 ${my - 7} H74 Q73 ${my + 10} 60 ${my + 10} Q47 ${my + 10} 46 ${my - 7} Z`, ink),
    oval(60, my + 5, 7, 3.5, c.tongue),
  ];
  const by = ey - r - 4;
  return {
    neutral: [
      ...eyes(r),
      ...pupils(r * 0.48, 1, 1),
      line(`M51 ${my - 1} Q60 ${my + 4} 69 ${my - 1}`, ink),
    ],
    hungry: [
      ...eyes(r),
      ...pupils(r * 0.48, 0, -r * 0.35),
      ...both((x, s) =>
        line(`M${x + 9 * s} ${by + 3} Q${x + 3 * s} ${by - 2} ${x - 5 * s} ${by - 1}`, c.brows),
      ),
      line(`M49 ${my - 3} Q60 ${my + 4} 71 ${my - 3}`, ink),
      fill(
        `M60 ${my + 1} Q66 ${my + 2} 71 ${my - 3} Q75 ${my + 4} 70 ${my + 7} Q63 ${my + 9} 60 ${my + 1} Z`,
        c.tongue,
      ),
    ],
    suspicious: [
      ...eyes(r),
      ...pupils(r * 0.48, r * 0.5, 2),
      ...both((x) =>
        fill(`M${x - r - 1.5} ${ey - r - 1.5} H${x + r + 1.5} V${ey - 2} H${x - r - 1.5} Z`, f.lid),
      ),
      ...both((x) => line(`M${x - r - 0.5} ${ey - 2} H${x + r + 0.5}`, c.brows)),
      line(`M52 ${my + 1} H70`, ink),
    ],
    impressed: [
      ...eyes(r * 1.15),
      ...pupils(r * 0.5),
      ...both((x) => dot(x + 2.5, ey - 3, 1.8, c.eye)),
      ...both((x) => line(`M${x - 8} ${by - 1} Q${x} ${by - 5} ${x + 8} ${by - 1}`, c.brows, 3)),
      oval(60, my + 1, 5, 6, ink),
    ],
    scandalized: [
      ...eyes(r * 1.25),
      ...pupils(r * 0.28),
      ...both((x, s) => line(`M${x + 11 * s} ${by + 1} L${x - 3 * s} ${by - 4}`, c.brows)),
      oval(60, my + 2, 9.5, 9, ink),
      oval(60, my + 6.5, 6, 3, c.tongue),
      fill(
        `M${rx + 16} ${ey + 1} Q${rx + 22} ${ey + 11} ${rx + 16} ${ey + 15} Q${rx + 10} ${ey + 11} ${rx + 16} ${ey + 1} Z`,
        c.tears,
      ),
    ],
    smug: [
      ...both((x) => line(`M${x - 9} ${ey} Q${x} ${ey - 6} ${x + 9} ${ey}`, ink)),
      line(`M${lx - 9} ${by + 3} L${lx + 8} ${by + 2}`, c.brows, 3),
      line(`M${rx - 8} ${by} Q${rx + 1} ${by - 6} ${rx + 10} ${by}`, c.brows, 3),
      line(`M50 ${my + 1} Q62 ${my + 5} 72 ${my - 5}`, ink),
    ],
    proud: [
      ...happy,
      ...both((x, s) => dot(x + 11 * s, ey + 13, 6, c.blush, 0.75)),
      line(`M46 ${my - 5} Q60 ${my + 10} 74 ${my - 5}`, ink),
    ],
    tears: [
      ...happy,
      ...both((x, s) =>
        line(
          `M${x + 5 * s} ${ey + 5} Q${x + 9 * s} ${ey + 14} ${x + 5 * s} ${ey + 23}`,
          c.tears,
          5,
        ),
      ),
      line(
        `M48 ${my - 2} Q51 ${my + 3} 55 ${my - 1} Q58 ${my + 4} 62 ${my - 1} Q65 ${my + 4} 68 ${my - 1} Q70 ${my + 2} 72 ${my - 3}`,
        ink,
      ),
    ],
    asleep: [
      ...both((x) => line(`M${x - 9} ${ey} Q${x} ${ey + 5} ${x + 9} ${ey}`, ink)),
      oval(60, my + 1, 4, 3.5, ink),
    ],
    cheering: [...happy, ...grin],
    /** Each character adds its own hand over the left eye. */
    facepalm: [
      line(`M${rx - 8} ${ey} H${rx + 9}`, ink),
      line(`M50 ${my + 2} Q61 ${my - 5} 72 ${my + 2}`, ink),
    ],
    victory: [star(lx, ey, f.gold, ink), star(rx, ey, f.gold, ink), ...grin],
  };
}

export const isRaised = (mood: GoblinMood) => mood === 'cheering' || mood === 'victory';
