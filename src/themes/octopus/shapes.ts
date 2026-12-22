import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { baseFaces, dot, fill, isRaised, line, oval, zs } from '../shapeKit';
import type { Faces } from '../shapeKit';
import { octopusChipColor, octopusColor as c } from './tokens';

const GOLD = octopusChipColor.rest;

/** Outer tentacles curl at the floor, or go up for cheering and victory. */
const OUTER_REST: Shape[] = [
  line('M34 82 Q30 104 14 103 Q4 101 8 92', c.ears, 10),
  line('M86 82 Q90 104 106 103 Q116 101 112 92', c.ears, 10),
];
const OUTER_UP: Shape[] = [
  line('M34 86 Q4 86 7 54 Q9 40 19 44', c.ears, 10),
  line('M86 86 Q116 86 113 54 Q111 40 101 44', c.ears, 10),
  dot(8, 66, 2.2, c.belly),
  dot(7.5, 57, 2.2, c.belly),
  dot(112, 66, 2.2, c.belly),
  dot(112.5, 57, 2.2, c.belly),
];
const BASE: Shape[] = [
  // Inner tentacles
  line('M42 86 Q42 110 28 114', c.ears, 10),
  line('M78 86 Q78 110 92 114', c.ears, 10),
  line('M53 88 Q54 106 48 114', c.body, 10),
  line('M67 88 Q66 106 72 114', c.body, 10),
  dot(33, 110, 2.2, c.belly),
  dot(39, 104, 2.2, c.belly),
  dot(87, 110, 2.2, c.belly),
  dot(81, 104, 2.2, c.belly),
  // Tall dome head
  fill(
    'M60 8 C88 8 100 28 100 50 C100 66 92 74 90 84 Q88 96 60 96 Q32 96 30 84 C28 74 20 66 20 50 C20 28 32 8 60 8 Z',
    c.body,
  ),
  // Spots
  oval(42, 25, 6, 4.5, c.belly),
  oval(54, 17, 3.5, 2.6, c.belly),
  oval(33, 36, 3, 3.5, c.belly),
];
const base = baseFaces(c, { lx: 46, rx: 74, ey: 59, my: 80, r: 10.5, lid: c.body, gold: GOLD });
const CHEEKS: Shape[] = [dot(33, 73, 5, c.blush, 0.4), dot(87, 73, 5, c.blush, 0.4)];

const FACES: Faces = {
  ...base,
  neutral: [...CHEEKS, ...base.neutral],
  asleep: [...CHEEKS, ...base.asleep, ...zs(99, 24, c.eye)],
  facepalm: [
    line('M50 88 Q61 81 72 88', c.pupil),
    line('M66 60 H83', c.pupil),
    line('M32 89 Q4 88 11 68 Q18 54 40 59', c.ears, 11),
    oval(45, 59, 15, 11.5, c.ears),
    dot(37, 59, 2.4, c.belly),
    dot(45, 59, 2.4, c.belly),
    dot(53, 59, 2.4, c.belly),
  ],
  victory: [
    ...base.victory,
    dot(108, 34, 10, GOLD),
    { kind: 'circle', cx: 108, cy: 34, r: 6, fill: 'none', stroke: c.eye, width: 1.8 },
  ],
};

/** The Budget Octopus. Every shape for a mood, back to front, in the 120 x 120 space. */
export function octopusShapes(mood: GoblinMood): Shape[] {
  return [...(isRaised(mood) ? OUTER_UP : OUTER_REST), ...BASE, ...FACES[mood]];
}
