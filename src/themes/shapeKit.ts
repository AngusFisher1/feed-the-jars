import type { GoblinMood, Shape, ShapePart } from '../art/goblinShapes';

/** Small helpers shared by the theme characters. Every shape stays in the 120 x 120 space. */
export const line = (d: string, color: string, width = 3.5): Shape => ({
  kind: 'path',
  d,
  stroke: color,
  width,
  join: 'round',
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

/** Name the piece of the character these shapes belong to, so it can move on its own. */
export const part = (name: ShapePart, shapes: Shape[]): Shape[] =>
  shapes.map((s) => ({ ...s, part: name }));

function mix(a: string, b: string, t: number): string {
  const at = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const ch = [0, 1, 2].map((i) => Math.round(at(a, i) * (1 - t) + at(b, i) * t));
  return `#${ch.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}
/** The two extra tones from docs/art-direction.md: shadows go blue-green, highlights go warm. */
export const shade = (c: string, t = 0.3) => mix(c, '#0a3350', t);
export const light = (c: string, t = 0.42) => mix(c, '#fff2b8', t);

/** The gold Rest chip, held up at the finish. */
export function goldChip(x: number, y: number, r: number, gold: string): Shape[] {
  const at = (radius: number, a: number) =>
    `${(x + radius * Math.cos(a)).toFixed(1)} ${(y + radius * Math.sin(a)).toFixed(1)}`;
  return [
    dot(x, y + r * 0.16, r, shade(gold)),
    dot(x, y, r, gold),
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i * Math.PI) / 3 + 0.3;
      const inner = r * 0.72;
      return fill(
        `M${at(r, a)}L${at(r, a + 0.42)}L${at(inner, a + 0.42)}L${at(inner, a)}Z`,
        '#fbf6e8',
      );
    }),
    dot(x, y, r * 0.55, light(gold)),
    dot(x + r * 0.05, y + r * 0.05, r * 0.5, gold),
  ];
}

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

/** Where open eyes point (`dx`, `dy`), how big the pupils are, and how wide the eyes open. */
export interface Look {
  dx?: number;
  dy?: number;
  size?: number;
  grow?: number;
}

/** One character's own eyes, brows and mouths. The moods below only say which to combine. */
export interface FaceParts {
  eyes: (look: Look) => Shape[];
  /** Half-closed lids, laid over open eyes. */
  lids: Shape[];
  happy: Shape[];
  shut: Shape[];
  /** `up`: raised. `worried`: inner ends raised. `cocked`: only the right one raised. */
  brows: Record<'up' | 'worried' | 'low' | 'cocked', Shape[]>;
  mouth: Record<
    | 'rest'
    | 'lick'
    | 'flat'
    | 'o'
    | 'gasp'
    | 'smirk'
    | 'smile'
    | 'wobble'
    | 'snore'
    | 'grin'
    | 'frown',
    Shape[]
  >;
  cheeks: Shape[];
  tears: Shape[];
}

export type Faces = Record<GoblinMood, Shape[]>;

export function faces(f: FaceParts): Faces {
  const m = f.mouth;
  const eyes = (look: Look) => part('eyes', f.eyes(look));
  return {
    neutral: [...eyes({ dx: 1.5, dy: 1 }), ...m.rest],
    hungry: [...eyes({ dy: 3, size: 1.1 }), ...f.brows.up, ...m.lick],
    suspicious: [...eyes({ dx: 5, dy: 2, size: 0.85 }), ...f.lids, ...f.brows.low, ...m.flat],
    impressed: [...eyes({ dy: -1, size: 1.05, grow: 1 }), ...f.brows.up, ...m.o],
    scandalized: [...eyes({ size: 0.5, grow: 2.4 }), ...f.brows.worried, ...m.gasp],
    smug: [...eyes({ dx: 4, dy: 2, size: 0.85 }), ...f.lids, ...f.brows.cocked, ...m.smirk],
    proud: [...f.happy, ...f.cheeks, ...m.smile],
    tears: [...f.happy, ...f.tears, ...m.wobble],
    asleep: [...f.shut, ...m.snore],
    cheering: [...f.happy, ...f.cheeks, ...m.grin],
    facepalm: [...eyes({ dx: 2, dy: 3, size: 0.85 }), ...f.lids, ...m.frown],
    victory: [...f.happy, ...f.cheeks, ...m.grin],
  };
}

/** Which way the limbs go in each mood. */
export type Pose = 'rest' | 'up' | 'hips' | 'shock' | 'palm' | 'chip';
export const POSE: Record<GoblinMood, Pose> = {
  neutral: 'rest',
  hungry: 'rest',
  suspicious: 'rest',
  impressed: 'rest',
  scandalized: 'shock',
  smug: 'hips',
  proud: 'hips',
  tears: 'rest',
  asleep: 'rest',
  cheering: 'up',
  facepalm: 'palm',
  victory: 'chip',
};
