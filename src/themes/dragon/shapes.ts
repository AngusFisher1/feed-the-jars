import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { POSE, dot, faces, fill, goldChip, light, line, oval, part, shade, zs } from '../shapeKit';
import type { Look, Pose } from '../shapeKit';
import { dragonChipColor, dragonColor as c } from './tokens';

const GOLD = dragonChipColor.rest;
const INK = c.pupil;
const HORN = c.belly;
const HORN_DARK = shade(c.belly);
const DARK = shade(c.body);
const WING = c.ears;
const WING_DARK = shade(c.ears);
const BELLY_DARK = shade(c.belly, 0.2);

const LEFT_DOWN = fill('M30 72L3 50Q8 60 4 70Q12 70 11 80Q19 78 21 90Z', WING);
const RIGHT_DOWN = fill('M90 72L117 48Q112 60 116 69Q108 70 109 80Q101 78 99 90Z', WING_DARK);
const WINGS_UP: Shape[] = [
  fill('M30 82L10 18Q9 32 1 40Q9 44 5 56Q13 58 11 70Q19 72 22 88Z', WING),
  fill('M90 82L110 16Q111 32 119 39Q111 44 115 56Q107 58 109 70Q101 72 98 88Z', WING_DARK),
  line('M28 76L12 24', c.knuckle, 3),
  line('M92 76L108 22', shade(c.knuckle), 3),
];
const WINGS: Record<Pose, Shape[]> = {
  rest: [LEFT_DOWN, RIGHT_DOWN],
  up: WINGS_UP,
  hips: [
    fill('M32 64L4 34Q7 46 1 54Q9 57 6 68Q14 69 14 80Q22 80 25 92Z', WING),
    fill('M88 64L116 32Q113 46 119 54Q111 57 114 68Q106 69 106 80Q98 80 95 92Z', WING_DARK),
  ],
  shock: WINGS_UP,
  palm: [RIGHT_DOWN],
  chip: WINGS_UP,
};

const HEAD: Shape[] = [
  // Horns, one chipped, and a ragged crest
  fill('M33 40C23 32 20 18 25 7C30 17 40 21 48 27Z', HORN),
  fill('M87 40C97 32 100 20 97 11L93 15L92 10C88 18 80 21 72 27Z', HORN_DARK),
  line('M24.6 21L31 18M27 29L35 24', HORN_DARK, 2.4),
  fill('M46 28L50 12L57 22L61 6L64 22L70 13L73 28Z', WING),
  // Narrow brow, wide jaw
  fill(
    'M59 21C81 20 94 35 94 54C94 64 102 71 101 85C100 104 82 112 60 112C37 112 18 103 19 84C19 71 26 64 26 54C26 35 38 22 59 21Z',
    c.body,
  ),
  fill(
    'M76 25C88 31 94 42 94 54C94 64 102 71 101 85C100 104 82 112 60 112C80 108 88 96 87 82C86 70 82 66 82 54C82 42 81 32 76 25Z',
    DARK,
  ),
  line('M34 47Q36 34 46 29', light(c.body), 4.5),
  // Scales, then the snout
  oval(33, 62, 2.4, 1.8, DARK),
  oval(29, 69, 1.9, 1.5, DARK),
  oval(36, 68, 1.6, 1.2, DARK),
  fill(
    'M26 90C26 77 42 71 60 71C79 71 95 77 95 90C95 102 80 108 60 108C41 108 26 102 26 90Z',
    c.belly,
  ),
  fill('M84 76C92 79 95 84 95 90C95 102 80 108 60 108C78 104 88 96 84 76Z', BELLY_DARK),
  fill('M47 79Q51 74 56 78Q52 81 47 79Z', c.knuckle),
  fill('M73 79Q69 74 64 78Q68 81 73 79Z', c.knuckle),
];

const fang = (x: number, y: number, h: number) =>
  fill(`M${x - 3.2} ${y}L${x} ${y + h}L${x + 3.4} ${y - 0.4}Z`, c.eye);

/* Slanted eyes with slits, under a heavy ridge. */
const eyes = ({ dx = 0, dy = 0, size = 1, grow = 0 }: Look): Shape[] => {
  const g = grow;
  return [
    fill(
      `M${34 - g} ${50 - g}C${40} ${43 - g} ${54 + g} ${46 - g} ${56 + g} 58C${54 + g} ${67 + g} ${36 - g} ${68 + g} ${34 - g} 50Z`,
      c.eye,
    ),
    fill(
      `M${86 + g} ${50 - g}C80 ${43 - g} ${66 - g} ${46 - g} ${64 - g} 58C${66 - g} ${67 + g} ${84 + g} ${68 + g} ${86 + g} 50Z`,
      c.eye,
    ),
    ...part(
      'pupils',
      [45, 75].flatMap((x) => [
        oval(x + dx, 56 + dy, 3.4 * size, 7 * size, INK),
        dot(x + dx - 1, 53 + dy, 1.2, c.eye),
      ]),
    ),
  ];
};
const RIDGE = (d: string) => line(d, c.brows, 4.6);

const FACES = faces({
  eyes,
  lids: [
    fill('M32 50C38 40 56 43 58 58Q46 53 32 54Z', shade(c.body, 0.16)),
    fill('M88 50C82 40 64 43 62 58Q74 53 88 54Z', shade(c.body, 0.42)),
  ],
  happy: [line('M35 60Q45 45 55 59', INK, 4), line('M65 59Q75 45 85 60', INK, 4)],
  shut: [line('M35 55Q45 64 55 59', INK), line('M85 55Q75 64 65 59', INK)],
  brows: {
    up: [RIDGE('M33 42Q42 35 52 39'), RIDGE('M87 42Q78 35 68 39')],
    worried: [RIDGE('M31 45Q42 43 51 35'), RIDGE('M89 45Q78 43 69 35')],
    low: [RIDGE('M31 45L56 54'), RIDGE('M89 45L64 54')],
    cocked: [RIDGE('M31 48Q44 45 56 53'), RIDGE('M65 43Q78 34 88 42')],
  },
  /* A long lipless mouth right across the snout, always with a fang out. */
  mouth: {
    rest: [line('M38 90Q52 96 62 92Q74 88 84 91', INK), fang(47, 92.6, 7), fang(77, 90, 6)],
    lick: [
      line('M36 88Q60 99 84 88', INK),
      fang(46, 91.6, 7),
      fill('M62 93Q72 93 80 89Q86 101 77 105Q66 106 62 93Z', c.tongue),
      line('M72 94L74 100', shade(c.tongue), 2),
    ],
    flat: [line('M40 93Q60 89 82 92', INK), fang(50, 91.6, 7), fang(74, 91, 6)],
    o: [oval(60, 94, 7, 7.6, INK), oval(60, 99, 4.4, 2.4, c.tongue)],
    gasp: [
      fill('M38 86Q60 80 82 86Q84 105 60 106Q36 105 38 86Z', INK),
      oval(60, 101, 12, 4.4, c.tongue),
      fang(47, 85.4, 7),
      fang(74, 85, 7),
    ],
    smirk: [line('M38 92Q64 99 85 83', INK), fang(74, 91.4, 6.6)],
    smile: [line('M36 86Q60 102 84 86', INK), fang(48, 92.4, 6.6), fang(72, 92.6, 6.6)],
    wobble: [line('M38 92Q44 86 49 92T60 92T71 92T82 90', INK), fang(55, 90.6, 6)],
    snore: [oval(62, 94, 8, 4.8, INK), fang(56, 91, 5)],
    grin: [
      fill('M35 84Q60 91 85 84Q84 106 60 106Q36 106 35 84Z', INK),
      oval(60, 101.6, 13, 4, c.tongue),
      fang(46, 86.6, 7.6),
      fang(74, 86.6, 7.6),
    ],
    frown: [line('M40 97Q60 85 82 96', INK), fang(52, 91, 6.6)],
  },
  cheeks: [oval(29, 73, 5.6, 4, c.blush), oval(91, 73, 5, 4, c.blush)],
  tears: [
    fill('M34 62C29 70 28 80 33 84C38 84 39 78 39 72Z', c.tears),
    fill('M86 62C91 70 92 80 87 84C82 84 81 78 81 72Z', c.tears),
  ],
});

const puff = (x: number, y: number, s: number): Shape[] => [
  oval(x, y, 7 * s, 5 * s, c.belly),
  oval(x + 6 * s, y - 4 * s, 5 * s, 4 * s, c.belly),
];
/** The dragon hugs its gold whenever it's pleased with itself. */
const HOARD: Shape[] = [
  ...[34, 48, 62, 76, 88].flatMap((x, i) => [
    oval(x, 111 - (i % 2) * 3, 9, 4.6, shade(GOLD)),
    oval(x, 109 - (i % 2) * 3, 9, 4.6, GOLD),
  ]),
  line('M20 94Q26 109 46 107', c.body, 10),
  line('M100 94Q95 109 76 107', DARK, 10),
  line('M42 104L49 107M42 109L49 110', c.knuckle, 2.6),
  line('M80 104L73 107M80 109L73 110', c.knuckle, 2.6),
];
const WING_OVER_FACE: Shape[] = [
  fill(
    'M16 100Q-2 78 14 56Q30 38 62 44Q56 52 62 60Q52 60 52 70Q42 68 38 78Q30 76 28 88Q24 92 24 102Z',
    WING,
  ),
  line('M18 92Q14 64 58 46M24 72Q36 58 58 59M22 82Q32 70 49 69', c.knuckle, 2.8),
];

/** The Budget Dragon. Every shape for a mood, back to front, in the 120 x 120 space. */
export function dragonShapes(mood: GoblinMood): Shape[] {
  return [
    ...part('ears', WINGS[POSE[mood]]),
    ...HEAD,
    ...FACES[mood],
    ...(mood === 'proud' || mood === 'smug' ? HOARD : []),
    ...(mood === 'scandalized' ? [...puff(20, 76, 1), ...puff(97, 78, 1)] : []),
    ...(mood === 'facepalm' ? WING_OVER_FACE : []),
    ...(mood === 'asleep' ? [...zs(100, 26, c.eye)] : []),
    ...(mood === 'victory' ? goldChip(60, 14, 13, GOLD) : []),
    ...(mood === 'victory'
      ? [line('M22 92Q-2 40 46 16', c.body, 9), line('M98 92Q122 40 74 16', DARK, 9)]
      : []),
  ];
}
