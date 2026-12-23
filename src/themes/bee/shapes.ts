import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { POSE, dot, faces, fill, goldChip, light, line, oval, part, shade, zs } from '../shapeKit';
import type { Look, Pose } from '../shapeKit';
import { beeChipColor, beeColor as c } from './tokens';

const GOLD = beeChipColor.rest;
const INK = c.pupil;
const WING = '#dff2ff';
const WING_DARK = '#a9cfe0';
const DARK = shade(c.body);
const STRIPE = c.brows;
const LIMB = c.ears;

const wing = (d: string, color = WING): Shape => fill(d, color, 0.9);
const WINGS: Record<Pose, Shape[]> = {
  rest: [
    wing('M30 66C10 56 -4 62 2 77C7 90 24 86 32 76Z'),
    wing('M90 66C110 56 124 63 118 78C113 90 96 86 88 76Z', WING_DARK),
    line('M27 73Q16 68 8 72M93 73Q104 68 112 72', '#8fbdd2', 2),
  ],
  up: [
    wing('M30 72C4 66 -6 34 8 26C22 20 32 44 34 62Z'),
    wing('M90 72C116 66 126 34 112 26C98 20 88 44 86 62Z', WING_DARK),
    wing('M30 80C16 72 0 76 3 88C7 98 24 94 32 86Z'),
    wing('M90 80C104 72 120 76 117 88C113 98 96 94 88 86Z', WING_DARK),
    line('M27 62Q20 44 12 36M93 62Q100 44 108 36', '#8fbdd2', 2),
  ],
  hips: [
    wing('M28 62C4 44 -8 60 1 74C8 84 24 82 32 74Z'),
    wing('M92 62C116 44 128 60 119 74C112 84 96 82 88 74Z', WING_DARK),
  ],
  // Forgot to flap: both wings hang straight down
  shock: [
    wing('M27 74C14 78 6 98 12 110C20 118 30 104 33 88Z'),
    wing('M93 74C106 78 114 98 108 110C100 118 90 104 87 88Z', WING_DARK),
  ],
  palm: [
    wing('M27 74C14 78 6 98 12 110C20 118 30 104 33 88Z'),
    wing('M93 74C106 78 114 98 108 110C100 118 90 104 87 88Z', WING_DARK),
  ],
  chip: [
    wing('M30 72C4 66 -6 34 8 26C22 20 32 44 34 62Z'),
    wing('M90 72C116 66 126 34 112 26C98 20 88 44 86 62Z', WING_DARK),
  ],
};
const PERKY: Shape[] = [
  line('M50 30C48 14 36 7 31 13C28 18 35 22 37 17', LIMB, 4),
  line('M70 30C72 14 85 8 90 14C92 19 85 22 83 17', LIMB, 4),
];
const LIMP: Shape[] = [
  line('M50 30C46 18 32 18 24 30', LIMB, 4),
  line('M70 30C74 18 88 18 96 30', LIMB, 4),
  dot(23, 32, 3.4, LIMB),
  dot(97, 32, 3.4, LIMB),
];

const BODY: Shape[] = [
  fill('M53 105L61 119L67 105Z', c.knuckle),
  fill(
    'M59 23C83 22 101 41 101 65C101 91 84 109 60 109C36 109 19 91 19 66C19 42 36 24 59 23Z',
    c.body,
  ),
  fill(
    'M78 27C92 33 101 47 101 65C101 91 84 109 60 109C80 100 90 84 88 62C87 46 84 35 78 27Z',
    DARK,
  ),
  fill('M24.3 87Q60 97 95.7 87Q93 92 89 96.4Q60 105 31 96.4Q27 92 24.3 87Z', STRIPE),
  fill('M37.6 102Q60 108 82.4 102Q77 106 70 107.7Q60 109.8 50 107.7Q43 106 37.6 102Z', STRIPE),
  line('M29 52Q33 39 43 33', light(c.body), 4.5),
  fill('M26 62C26 46 42 38 60 38C79 38 94 46 94 62C94 78 80 86 60 86C41 86 26 78 26 62Z', c.belly),
  fill('M84 46C91 50 94 55 94 62C94 78 80 86 60 86C80 80 90 66 84 46Z', shade(c.belly, 0.18)),
  fill('M45 27Q50 34 53 27Q57 37 61 26Q64 36 68 27Q71 34 75 28Q68 21 60 22Q51 22 45 27Z', STRIPE),
];

/* Huge glossy eyes with no whites. A second, smaller shine makes them look wet. */
const eyes = ({ dx = 0, dy = 0, size = 1, grow = 0 }: Look): Shape[] =>
  [44, 76].flatMap((x, i) => [
    oval(x, 59, 10.4 + grow, 13 + grow, INK),
    fill(
      `M${x - 6} 66Q${x} 73 ${x + 6} 66Q${x} 69 ${x - 6} 66Z`,
      i ? shade(c.brows, 0.1) : light(c.brows, 0.3),
    ),
    ...part('pupils', [
      oval(x - 3 + dx * 0.8, 54 + dy, 3.6 * size, 4.4 * size, c.eye),
      dot(x + 3.4 + dx * 0.6, 61 + dy, 1.7 * size, c.eye),
    ]),
  ]);
const wisp = (d: string) => line(d, STRIPE, 3.4);

const FACES = faces({
  eyes,
  lids: [
    fill('M32 59C32 42 56 42 56 59Q44 55 32 59Z', shade(c.belly, 0.16)),
    fill('M64 59C64 42 88 42 88 59Q76 55 64 59Z', shade(c.belly, 0.3)),
  ],
  happy: [line('M34 63Q44 47 54 63', INK, 4.4), line('M66 63Q76 47 86 63', INK, 4.4)],
  shut: [line('M34 60Q44 69 54 60', INK), line('M66 60Q76 69 86 60', INK)],
  brows: {
    up: [wisp('M37 42Q44 37 50 41'), wisp('M70 41Q76 37 83 42')],
    worried: [wisp('M34 46Q42 44 49 38'), wisp('M86 46Q78 44 71 38')],
    low: [wisp('M34 49L55 56'), wisp('M86 49L65 56')],
    cocked: [wisp('M34 52Q45 50 54 54'), wisp('M67 42Q77 35 86 43')],
  },
  /* A tiny mouth between big cheeks. */
  mouth: {
    rest: [line('M55 75Q60 79.4 65 75', INK, 3)],
    lick: [
      line('M52 74Q60 80 68 74', INK, 3),
      fill('M58 77Q63 78 66 75.6L65 85Q62 90 59 85Z', c.tongue),
    ],
    flat: [line('M55 77.4L66 76', INK, 3)],
    o: [oval(60, 77, 4, 4.6, INK)],
    gasp: [oval(60, 77.6, 6, 6.6, INK), oval(60, 81.4, 3.6, 2, c.tongue)],
    smirk: [line('M53 77Q62 81 68 73', INK, 3)],
    smile: [line('M51 73Q60 83 69 73', INK, 3)],
    wobble: [line('M51 77Q55 73 58 77T64 77T69 76', INK, 3)],
    snore: [oval(60, 77, 4.4, 3.4, INK)],
    grin: [
      fill('M49 72Q60 76 71 72Q71 85 60 85Q49 85 49 72Z', INK),
      oval(60, 82, 5.6, 2.6, c.tongue),
    ],
    frown: [line('M54 79Q60 74 67 79', INK, 3)],
  },
  cheeks: [oval(32, 74, 5, 3.6, c.blush), oval(88, 74, 5, 3.6, c.blush)],
  tears: [
    fill('M33 65C28 72 28 80 33 84C37 84 38 79 37 73Z', c.tears),
    fill('M87 65C92 72 92 80 87 84C83 84 82 79 83 73Z', c.tears),
  ],
});

const LIMBS: Partial<Record<Pose, Shape[]>> = {
  hips: [line('M27 82Q8 88 26 99', LIMB, 6), line('M93 82Q112 88 94 99', shade(LIMB), 6)],
  up: [line('M27 88Q10 82 14 68', LIMB, 6), line('M93 88Q110 82 106 68', shade(LIMB), 6)],
  shock: [line('M30 98Q22 86 36 82', LIMB, 6), line('M90 98Q98 86 84 82', shade(LIMB), 6)],
  palm: [
    line('M31 96Q4 84 29 64', LIMB, 6),
    line('M88 98Q114 86 91 68', shade(LIMB), 6),
    line('M30 63L52 56M30 65L54 63M31 67L52 70', LIMB, 5),
    line('M90 67L72 60M90 69L71 67', shade(LIMB), 5),
  ],
};

/** The Budget Bee. Every shape for a mood, back to front, in the 120 x 120 space. */
export function beeShapes(mood: GoblinMood): Shape[] {
  const pose = POSE[mood];
  const limp = pose === 'shock' || pose === 'palm' || mood === 'asleep';
  return [
    ...part('ears', WINGS[pose]),
    ...(limp ? LIMP : PERKY),
    ...BODY,
    ...FACES[mood],
    ...(LIMBS[pose] ?? []),
    ...(mood === 'asleep' ? zs(100, 30, c.eye) : []),
    ...(mood === 'victory'
      ? [
          ...goldChip(60, 13, 12.5, GOLD),
          line('M22 84Q2 34 46 14', LIMB, 6),
          line('M98 84Q118 34 74 14', shade(LIMB), 6),
        ]
      : []),
  ];
}
