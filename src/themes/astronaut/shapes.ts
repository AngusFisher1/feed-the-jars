import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { astronautColor as a, astronautChipColor } from './tokens';

/**
 * The Budget Astronaut. Same 12 moods, Shape format and 120 x 120 space as goblinShapes.ts:
 * one shared base (helmet, face, collar, suit), then a face layer per mood.
 * Eyes sit at (46, 64) and (74, 64) and the mouth is centered on (60, 85) in every mood.
 */
const INK = a.pupil;
const GOLD = astronautChipColor.rest;
const line = (d: string, color: string = INK, width = 3.5): Shape => ({
  kind: 'path',
  d,
  stroke: color,
  width,
});
const fill = (d: string, color: string, opacity?: number): Shape => ({
  kind: 'path',
  d,
  fill: color,
  opacity,
});
const dot = (cx: number, cy: number, r: number, color: string, opacity?: number): Shape => ({
  kind: 'circle',
  cx,
  cy,
  r,
  fill: color,
  opacity,
});
const oval = (cx: number, cy: number, rx: number, ry: number, color: string): Shape => ({
  kind: 'ellipse',
  cx,
  cy,
  rx,
  ry,
  fill: color,
});

const LX = 46;
const RX = 74;
const EY = 64;
const eyes = (r: number): Shape[] => [dot(LX, EY, r, a.eye), dot(RX, EY, r, a.eye)];
const pupils = (r: number, dx = 0, dy = 0): Shape[] => [
  dot(LX + dx, EY + dy, r, INK),
  dot(RX + dx, EY + dy, r, INK),
];
const happyEyes: Shape[] = [line('M37 66 Q46 54 55 66'), line('M65 66 Q74 54 83 66')];
const bigGrin: Shape[] = [
  fill('M46 78 Q60 78 74 78 Q73 95 60 95 Q47 95 46 78 Z', INK),
  oval(60, 90, 7, 3.5, a.tongue),
];
const star = (cx: number): Shape => ({
  kind: 'path',
  d: `M${cx} 53 L${cx + 3} 60 L${cx + 10} 61 L${cx + 5} 66 L${cx + 6} 73 L${cx} 69 L${cx - 6} 73 L${cx - 5} 66 L${cx - 10} 61 L${cx - 3} 60 Z`,
  fill: GOLD,
  stroke: INK,
  width: 2,
  join: 'round',
});

const BASE: Shape[] = [
  // Antenna, tipped left so it clears the Zs
  line('M38 24 L30 10', a.knuckle, 3.5),
  dot(29, 8, 5, a.ears),
  // Suit shoulders and collar ring
  fill('M20 120 Q22 102 44 100 L76 100 Q98 102 100 120 Z', a.ears),
  oval(60, 103, 27, 7, a.knuckle),
  // Ear caps, then the helmet shell with a shaded underside
  oval(15, 62, 7, 13, a.ears),
  oval(105, 62, 7, 13, a.ears),
  dot(60, 60, 45, a.body),
  fill('M17 73 A45 45 0 0 0 103 73 A52 52 0 0 1 17 73 Z', a.knuckle, 0.55),
  // Visor rim, face, hair
  fill(
    'M60 26 C87 26 99 40 99 63 C99 88 84 101 60 101 C36 101 21 88 21 63 C21 40 33 26 60 26 Z',
    a.knuckle,
  ),
  fill(
    'M60 30 C84 30 95 43 95 63 C95 85 81 97 60 97 C39 97 25 85 25 63 C25 43 36 30 60 30 Z',
    a.belly,
  ),
  fill(
    'M31 46 C36 35 46 30 60 30 C74 30 84 35 89 46 C79 45 71 41 66 36 C58 43 45 47 31 46 Z',
    a.brows,
  ),
];

/** Glass highlight. Drawn over the face so the face reads as inside the helmet. */
const SHINE: Shape[] = [
  { kind: 'path', d: 'M83 38 Q91 46 91.5 58', stroke: a.eye, width: 3.5, opacity: 0.75 },
];

const ARMS_UP: Shape[] = [
  line('M29 109 Q3 94 7 50', a.ears, 11),
  line('M91 109 Q117 94 113 50', a.ears, 11),
  dot(8, 42, 8, a.body),
  dot(112, 42, 8, a.body),
];

const FACES: Record<GoblinMood, Shape[]> = {
  neutral: [...eyes(10), ...pupils(4.8, 1, 1), line('M51 84 Q60 89 69 84')],
  hungry: [
    ...eyes(10),
    ...pupils(4.8, 0, -3.5),
    line('M36 53 Q42 48 50 49', a.brows),
    line('M84 53 Q78 48 70 49', a.brows),
    line('M49 82 Q60 89 71 82'),
    fill('M60 86 Q66 87 71 82 Q75 89 70 92 Q63 94 60 86 Z', a.tongue),
  ],
  suspicious: [
    ...eyes(10),
    ...pupils(4.8, 5, 2),
    fill('M34 52 H57 V62 H34 Z', a.belly),
    fill('M63 52 H86 V62 H63 Z', a.belly),
    line('M35 62 H57', a.brows, 3.5),
    line('M63 62 H85', a.brows, 3.5),
    line('M52 86 H70'),
  ],
  impressed: [
    ...eyes(11.5),
    ...pupils(5),
    dot(48.5, 61, 1.8, a.eye),
    dot(76.5, 61, 1.8, a.eye),
    line('M38 49 Q46 45 54 49', a.brows, 3),
    line('M66 49 Q74 45 82 49', a.brows, 3),
    oval(60, 86, 5, 6, INK),
  ],
  scandalized: [
    ...eyes(12.5),
    ...pupils(2.8),
    line('M34 51 L48 47', a.brows),
    line('M86 51 L72 47', a.brows),
    oval(60, 86, 9.5, 9.5, INK),
    oval(60, 91, 6, 3, a.tongue),
    fill('M88 66 Q94 76 88 80 Q82 76 88 66 Z', a.tears),
  ],
  smug: [
    line('M37 64 Q46 58 55 64'),
    line('M65 64 Q74 58 83 64'),
    line('M37 54 L54 53', a.brows, 3),
    line('M66 50 Q75 45 84 51', a.brows, 3),
    line('M50 86 Q62 90 72 80'),
  ],
  proud: [
    ...happyEyes,
    dot(35, 76, 6, a.blush, 0.75),
    dot(85, 76, 6, a.blush, 0.75),
    line('M46 80 Q60 95 74 80'),
  ],
  tears: [
    ...happyEyes,
    line('M41 69 Q37 78 41 87', a.tears, 5),
    line('M79 69 Q83 78 79 87', a.tears, 5),
    line('M48 83 Q51 88 55 84 Q58 89 62 84 Q65 89 68 84 Q70 87 72 82'),
  ],
  asleep: [
    line('M37 64 Q46 69 55 64'),
    line('M65 64 Q74 69 83 64'),
    oval(60, 86, 4, 3.5, INK),
    { kind: 'text', x: 94, y: 26, size: 17, text: 'Z', fill: a.eye },
    { kind: 'text', x: 107, y: 12, size: 12, text: 'z', fill: a.eye },
  ],
  cheering: [...happyEyes, ...bigGrin],
  facepalm: [
    line('M66 64 H83'),
    line('M50 87 Q61 80 72 87'),
    line('M28 110 Q0 92 32 70', a.ears, 11),
    oval(45, 63, 15, 11.5, a.body),
    line('M38 58 V68 M45 56 V67 M52 58 V67', a.knuckle, 2.5),
  ],
  victory: [
    star(LX),
    star(RX),
    ...bigGrin,
    dot(110, 32, 10, GOLD),
    { kind: 'circle', cx: 110, cy: 32, r: 6, fill: 'none', stroke: a.eye, width: 1.8 },
    dot(114.2, 27.8, 1.9, a.eye),
  ],
};

/** Every shape for a mood, back to front, in the 120 x 120 coordinate space. */
export function astronautShapes(mood: GoblinMood): Shape[] {
  const armsUp = mood === 'cheering' || mood === 'victory';
  return [...(armsUp ? ARMS_UP : []), ...BASE, ...FACES[mood], ...SHINE];
}
