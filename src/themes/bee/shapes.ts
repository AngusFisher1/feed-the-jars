import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { baseFaces, dot, fill, isRaised, line, oval, zs } from '../shapeKit';
import type { Faces } from '../shapeKit';
import { beeChipColor, beeColor as c } from './tokens';

const GOLD = beeChipColor.rest;
const WING = '#dff2ff';

const wing = (d: string): Shape => fill(d, WING, 0.88);
const WINGS_REST: Shape[] = [
  wing('M30 66 C10 58 -4 64 2 78 C7 90 24 86 32 76 Z'),
  wing('M90 66 C110 58 124 64 118 78 C113 90 96 86 88 76 Z'),
];
const WINGS_UP: Shape[] = [
  wing('M30 72 C4 66 -6 34 8 26 C22 20 32 44 34 62 Z'),
  wing('M90 72 C116 66 126 34 112 26 C98 20 88 44 86 62 Z'),
  wing('M30 80 C16 72 0 76 3 88 C7 98 24 94 32 86 Z'),
  wing('M90 80 C104 72 120 76 117 88 C113 98 96 94 88 86 Z'),
];
const BASE: Shape[] = [
  // Curled antennae
  line('M50 30 C48 14 36 7 31 13 C28 18 35 22 37 17', c.ears, 4),
  line('M70 30 C72 14 84 7 89 13 C92 18 85 22 83 17', c.ears, 4),
  // Stinger, body, two stripes
  fill('M54 106 L60 119 L66 106 Z', c.knuckle),
  oval(60, 66, 41, 43, c.body),
  fill(
    'M24.3 87 Q60 96 95.7 87 A41 43 0 0 1 89 96.4 Q60 105 31 96.4 A41 43 0 0 1 24.3 87 Z',
    c.brows,
  ),
  fill(
    'M37.6 102 Q60 108 82.4 102 A41 43 0 0 1 70 107.7 Q60 109.8 50 107.7 A41 43 0 0 1 37.6 102 Z',
    c.brows,
  ),
  // Face patch and a tuft of fuzz
  oval(60, 62, 34, 25, c.belly),
  fill(
    'M46 27 Q50 34 53 27 Q57 36 60 26 Q63 36 67 27 Q70 34 74 27 Q68 22 60 23 Q52 22 46 27 Z',
    c.brows,
  ),
];
const CHEEKS: Shape[] = [dot(33, 71, 5, c.blush, 0.55), dot(87, 71, 5, c.blush, 0.55)];
const base = baseFaces(c, { lx: 46, rx: 74, ey: 59, my: 78, r: 10, lid: c.belly, gold: GOLD });

const FACES: Faces = {
  ...base,
  neutral: [
    ...CHEEKS,
    ...base.neutral.slice(0, 4),
    // Shiny eyes and a brisk smile
    dot(49.5, 56.5, 1.8, c.eye),
    dot(77.5, 56.5, 1.8, c.eye),
    line('M50 75 Q60 85 70 75', c.pupil),
  ],
  asleep: [...CHEEKS, ...base.asleep, ...zs(99, 34, c.eye)],
  cheering: [...CHEEKS, ...base.cheering],
  facepalm: [
    ...base.facepalm,
    line('M31 93 Q4 84 29 64', c.ears, 8),
    oval(44, 59, 14, 11, c.ears),
    line('M37 54 V64 M44 52 V63 M51 54 V63', c.knuckle, 2.5),
  ],
  victory: [
    ...CHEEKS,
    ...base.victory,
    dot(108, 16, 10, GOLD),
    { kind: 'circle', cx: 108, cy: 16, r: 6, fill: 'none', stroke: c.eye, width: 1.8 },
  ],
};

/** The Budget Bee. Every shape for a mood, back to front, in the 120 x 120 space. */
export function beeShapes(mood: GoblinMood): Shape[] {
  return [...(isRaised(mood) ? WINGS_UP : WINGS_REST), ...BASE, ...FACES[mood]];
}
