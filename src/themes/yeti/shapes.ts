import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { POSE, dot, faces, fill, goldChip, light, line, oval, part, shade, zs } from '../shapeKit';
import type { Look, Pose } from '../shapeKit';
import { yetiChipColor, yetiColor as c } from './tokens';

const GOLD = yetiChipColor.rest;
const HORN = '#d8b98a';
const INK = c.pupil;
const FUR_DARK = shade(c.body, 0.2);
const ARM = shade(c.body, 0.1);
const MITT = c.ears;
const MITT_DARK = shade(c.ears);
/** Shaggy silhouette: 17 tufts swept downward. */
const FUR =
  'M52 24Q55.6 18.2 60 15Q64.4 18.2 67.7 23.7Q75.9 20.6 84 20.9Q83.9 24.3 82.1 29.3Q91.2 29.3 98.6 32.3Q97.3 35.5 93.5 39.7Q102.3 42.7 108 48.2Q105.7 50.7 100.4 53.5Q107.6 59.1 111 66.4Q107.9 67.8 101.8 68.9Q106.6 76.4 107 84.3Q103.6 84.6 97.6 83.7Q99.2 92.1 96.7 99.7Q93.5 98.7 88.3 96Q86.6 104.1 81.5 110.4Q78.8 108.3 75.2 104.2Q70.3 110.9 63.3 114.9Q61.6 112 60 107Q58.4 112 56.7 114.9Q49.7 110.9 44.8 104.2Q41.2 108.3 38.5 110.4Q33.4 104.1 31.7 96Q26.5 98.7 23.3 99.7Q20.8 92.1 22.4 83.7Q16.4 84.6 13 84.3Q13.4 76.4 18.2 68.9Q12.1 67.8 9 66.4Q12.4 59.1 19.6 53.5Q14.3 50.7 12 48.2Q17.7 42.7 26.5 39.7Q22.7 35.5 21.4 32.3Q28.8 29.3 37.9 29.3Q36.1 24.3 36 20.9Q44.1 20.6 52.3 23.7Z';
/** The tufts on the side away from the lamp. */
const FUR_SHADE =
  'M84 20.9Q83.9 24.3 82.1 29.3Q91.2 29.3 98.6 32.3Q97.3 35.5 93.5 39.7Q102.3 42.7 108 48.2Q105.7 50.7 100.4 53.5Q107.6 59.1 111 66.4Q107.9 67.8 101.8 68.9Q106.6 76.4 107 84.3Q103.6 84.6 97.6 83.7Q99.2 92.1 96.7 99.7Q93.5 98.7 88.3 96Q86.6 104.1 81.5 110.4Q78.8 108.3 75.2 104.2Q70.3 110.9 63.3 114.9Q80 98 86 80Q92 48 78 23Z';

const mitten = (x: number, y: number, color: string, side: 1 | -1): Shape[] => [
  oval(x, y, 9, 10, color),
  oval(x - 8 * side, y + 2, 4, 5, color),
];
const ARMS: Record<Pose, Shape[]> = {
  rest: [],
  up: [
    line('M24 88Q2 74 9 46', ARM, 14),
    line('M96 88Q118 74 111 46', FUR_DARK, 14),
    ...mitten(10, 34, MITT, -1),
    ...mitten(110, 34, MITT_DARK, 1),
  ],
  hips: [line('M24 70Q-2 84 24 98', ARM, 12), line('M96 70Q122 84 96 98', FUR_DARK, 12)],
  shock: [],
  palm: [],
  chip: [line('M24 88Q-2 60 22 22', ARM, 13), line('M96 88Q122 60 98 22', FUR_DARK, 13)],
};
const HORNS: Shape[] = [
  fill('M34 30C26 25 25 15 29 8C32 15 40 17 46 21Z', HORN),
  fill('M86 30C94 25 95 16 92 9C88 15 80 17 74 21Z', shade(HORN)),
];
const BODY: Shape[] = [
  fill(FUR, c.body),
  fill(FUR_SHADE, FUR_DARK),
  line('M31 41L36 33M41 33L45 28M22 60L20 67M53 29L51 34', light(c.body, 0.7), 3),
  line('M98 60L100 67M89 42L85 35M67 30L69 35', shade(c.body, 0.38), 2.6),
  // Face with a fur widow's peak
  fill('M60 47C66 38 90 38 91 60C92 80 78 90 60 90C42 90 28 80 29 60C30 38 54 38 60 47Z', c.belly),
  fill('M80 43C88 46 91 52 91 60C92 80 78 90 60 90C78 84 86 70 80 43Z', shade(c.belly, 0.2)),
];
const SCARF: Shape[] = [
  fill('M23 92Q60 108 97 92Q102 100 97 105Q60 121 23 105Q18 100 23 92Z', MITT),
  fill('M78 98Q90 96 97 92Q102 100 97 105Q86 112 74 114Z', MITT_DARK),
  fill('M75 104L92 101L95 119L79 120Z', MITT_DARK),
  line('M36 98.5L35 108M50 102L50 111.5M64 102L65 111.5M81.6 113.6H92', c.eye, 2.5),
];
/** Pulled up to the eyes, for bad news. */
const SCARF_UP: Shape[] = [
  fill('M21 70Q60 82 99 70Q105 92 98 105Q60 121 22 105Q15 90 21 70Z', MITT),
  fill('M84 74Q94 73 99 70Q105 92 98 105Q86 112 74 114Q88 96 84 74Z', MITT_DARK),
  line('M34 76L32 106M48 79L47 111M62 80L63 112M76 79L78 109', c.eye, 2.6),
];
const NOSE: Shape[] = [
  fill('M52 68C52 62 67 62 68 68C68 74 63 76 60 76C56 76 52 73 52 68Z', c.brows),
  oval(56.6, 67, 2, 1.3, light(c.brows, 0.35)),
];

/* Small black beads set deep in the fur. The shine shows where they point. */
const eyes = ({ dx = 0, dy = 0, size = 1, grow = 0 }: Look): Shape[] => {
  const r = 5.4 * (size < 0.6 ? 0.8 : size) + grow * 0.3;
  return [
    ...(grow > 2 ? [oval(45, 60, 9, 9.6, c.eye), oval(75, 60, 9, 9.6, c.eye)] : []),
    ...part(
      'pupils',
      [45, 75].flatMap((x) => [
        oval(x + dx * 0.7, 60 + dy * 0.6, r, r * 1.12, INK),
        dot(x + dx * 0.7 - 1.6, 57.8 + dy * 0.6, 1.9, c.eye),
      ]),
    ),
  ];
};
const tuft = (d: string) => line(d, shade(c.body, 0.3), 6);

const FACES = faces({
  eyes,
  lids: [
    fill('M35 57Q45 46 56 58Q45 58 35 60Z', shade(c.belly, 0.3)),
    fill('M85 57Q75 46 64 58Q75 58 85 60Z', shade(c.belly, 0.42)),
  ],
  happy: [line('M37 63Q45 52 53 63', INK, 4), line('M67 63Q75 52 83 63', INK, 4)],
  shut: [line('M38 60Q45 65 52 60', INK), line('M68 60Q75 65 82 60', INK)],
  /* Eyebrows are tufts of fur. */
  brows: {
    up: [tuft('M36 47Q44 41 52 46'), tuft('M84 47Q76 41 68 46')],
    worried: [tuft('M34 50Q44 48 52 42'), tuft('M86 50Q76 48 68 42')],
    low: [tuft('M35 49L55 55'), tuft('M85 49L65 55')],
    cocked: [tuft('M35 52Q45 50 55 54'), tuft('M66 46Q76 39 85 47')],
  },
  /* A small mouth tucked under a big nose, with two square bottom teeth. */
  mouth: {
    rest: [line('M53 81Q60 84 68 80', INK, 3)],
    lick: [
      line('M49 79Q60 87 72 79', INK, 3),
      fill('M61 83Q68 83 72 79Q77 87 71 90Q63 91 61 83Z', c.tongue),
    ],
    flat: [line('M54 82H69', INK, 3), fill('M58 82V77.6H62.4V82Z', c.eye)],
    o: [oval(60, 83, 4.6, 5, INK)],
    gasp: [oval(60, 83, 8, 6.4, INK)],
    smirk: [line('M51 82Q63 86 71 77', INK, 3), fill('M61 83.4L62 78.6L66 79.4L66 82.2Z', c.eye)],
    smile: [line('M47 78Q60 90 73 78', INK, 3)],
    wobble: [line('M49 82Q53 78 57 82T64 82T72 81', INK, 3)],
    snore: [oval(61, 82, 5.4, 3.8, INK)],
    grin: [
      fill('M46 77Q60 81 74 77Q73 90 60 90Q47 90 46 77Z', INK),
      fill('M54 89V84H59V90ZM61 90V84H66V89Z', c.eye),
    ],
    frown: [line('M52 85Q60 79 69 85', INK, 3)],
  },
  cheeks: [oval(36, 72, 5, 3.6, c.blush), oval(84, 72, 5, 3.6, c.blush)],
  tears: [
    fill('M38 65C34 72 34 80 38 83C42 83 43 78 42 72Z', c.tears),
    fill('M82 65C86 72 86 80 82 83C78 83 77 78 78 72Z', c.tears),
  ],
});

/** The Budget Yeti. Every shape for a mood, back to front, in the 120 x 120 space. */
export function yetiShapes(mood: GoblinMood): Shape[] {
  const hiding = mood === 'scandalized' || mood === 'facepalm';
  return [
    ...part('ears', HORNS),
    ...ARMS[POSE[mood]],
    ...BODY,
    ...NOSE,
    ...FACES[mood],
    ...(hiding ? SCARF_UP : SCARF),
    ...(mood === 'scandalized'
      ? [...mitten(34, 76, MITT_DARK, -1), ...mitten(86, 76, MITT_DARK, 1)]
      : []),
    ...(mood === 'facepalm'
      ? [
          line('M24 96Q2 84 32 66', ARM, 13),
          ...mitten(45, 58, MITT, -1),
          line('M40 52V62M46 51V62', light(MITT), 2.4),
        ]
      : []),
    ...(mood === 'proud' || mood === 'smug'
      ? [...mitten(25, 97, MITT_DARK, -1), ...mitten(95, 97, MITT_DARK, 1)]
      : []),
    ...(mood === 'asleep' ? zs(98, 24, c.eye) : []),
    ...(mood === 'victory'
      ? [
          ...goldChip(60, 14, 13.5, GOLD),
          line('M22 24Q30 12 42 13', ARM, 11),
          line('M98 24Q90 12 78 13', FUR_DARK, 11),
          oval(43, 14, 7, 6.6, MITT),
          oval(77, 14, 7, 6.6, MITT_DARK),
        ]
      : []),
  ];
}
