import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { POSE, dot, faces, fill, goldChip, light, line, oval, part, shade, zs } from '../shapeKit';
import type { Look, Pose } from '../shapeKit';
import { octopusChipColor, octopusColor as c } from './tokens';

const GOLD = octopusChipColor.rest;
const INK = c.pupil;
const BODY = c.body;
const DARK = shade(c.body, 0.22);
const ARM = c.ears;
const ARM_DARK = shade(c.ears, 0.24);
const sucker = (x: number, y: number) => dot(x, y, 2.2, c.belly);

/* Two outer arms, one pair per pose. They curl on the floor unless there's something to do. */
const ARMS: Record<Pose, Shape[]> = {
  rest: [
    line('M34 82Q30 105 14 104Q3 102 8 92Q12 87 17 91', ARM, 10),
    line('M86 82Q90 105 106 104Q117 101 112 92Q108 87 103 91', ARM_DARK, 10),
    sucker(24, 98),
    sucker(16, 103),
  ],
  up: [
    line('M34 86Q4 88 7 56Q8 36 20 40', ARM, 10),
    line('M86 86Q117 86 113 52Q110 33 99 38', ARM_DARK, 10),
    ...[70, 60, 50].flatMap((y) => [sucker(8, y), sucker(112, y - 2)]),
  ],
  hips: [
    line('M33 80Q8 80 9 94Q11 104 32 98', ARM, 10),
    line('M87 80Q112 80 111 94Q109 104 88 98', ARM_DARK, 10),
    sucker(10, 91),
    sucker(17, 101),
  ],
  shock: [
    line('M34 88Q8 100 10 78Q12 66 26 72', ARM, 10),
    line('M86 88Q112 100 110 78Q108 66 94 72', ARM_DARK, 10),
    sucker(11, 84),
    sucker(109, 84),
  ],
  palm: [line('M86 82Q90 105 106 104Q117 101 112 92Q108 87 103 91', ARM_DARK, 10)],
  chip: [
    line('M34 86Q4 88 7 56Q8 36 20 40', ARM, 10),
    line('M86 86Q112 84 107 46', ARM_DARK, 10),
    sucker(8, 66),
    sucker(8, 56),
    sucker(108, 66),
  ],
};
/** The facepalm takes three arms. */
const PALM: Shape[] = [
  line('M31 90Q2 84 14 62Q24 50 62 55', ARM_DARK, 10),
  line('M30 94Q-4 72 16 50Q30 40 58 45', ARM, 10),
  line('M88 92Q114 78 100 62Q90 54 66 66', ARM_DARK, 10),
  sucker(28, 47),
  sucker(37, 45),
  sucker(46, 44.6),
  sucker(92, 62),
  sucker(83, 60),
];

const TORSO: Shape[] = [
  line('M42 86Q42 110 28 114', ARM, 10),
  line('M78 86Q78 110 92 114', ARM_DARK, 10),
  line('M53 88Q54 106 48 114', BODY, 10),
  line('M67 88Q66 106 72 114', DARK, 10),
  sucker(33, 110),
  sucker(39, 104),
  sucker(87, 110),
  sucker(81, 104),
  // Tall head, leaning a little, with the light side on the left
  fill(
    'M57 8C86 6 101 27 100 50C99 66 92 74 90 84Q88 96 60 96Q32 96 30 84C28 74 19 66 20 50C21 27 34 9 57 8Z',
    BODY,
  ),
  fill(
    'M76 12C93 19 101 34 100 50C99 66 92 74 90 84Q88 96 60 96Q76 88 80 70C87 50 88 30 76 12Z',
    DARK,
  ),
  line('M30 34Q35 21 47 16', light(BODY), 4.5),
  oval(43, 29, 6, 4.5, c.belly),
  oval(56, 20, 3.6, 2.7, c.belly),
  oval(33, 41, 2.6, 3.2, c.belly),
  oval(91, 40, 3, 4.4, BODY),
  oval(86, 28, 2, 2.6, BODY),
];

/* An octopus has flat, sideways pupils. */
const eyes = ({ dx = 0, dy = 0, size = 1, grow = 0 }: Look): Shape[] => [
  oval(46, 58, 10 + grow, 11.5 + grow, c.eye),
  oval(74, 58, 9.4 + grow, 11 + grow, c.eye),
  ...part(
    'pupils',
    [46, 74].flatMap((x) => [
      line(`M${x + dx - 3.4 * size} ${58 + dy}H${x + dx + 3.4 * size}`, INK, 6.4 * size),
      dot(x + dx - 2.4 * size, 56.6 + dy, 1.3 * size, c.eye),
    ]),
  ),
];
const lid = (x: number, w: number, color: string) =>
  fill(`M${x - w} 57C${x - w} 42 ${x + w} 42 ${x + w} 57Q${x} 54 ${x - w} 57Z`, color);

const FACES = faces({
  eyes,
  lids: [lid(46, 11.6, shade(BODY, 0.16)), lid(74, 11, shade(BODY, 0.38))],
  happy: [line('M37 61Q46 46 55 61', INK, 4), line('M65.6 61Q74 47 82.6 61', INK, 4)],
  shut: [line('M37 59Q46 66 55 59', INK), line('M65.6 59Q74 66 82.6 59', INK)],
  brows: {
    up: [line('M38 41Q45 35 53 39', c.brows, 4), line('M67 39Q75 35 82 41', c.brows, 4)],
    worried: [line('M35 45Q44 41 51 36', c.brows, 4), line('M85 45Q76 41 69 36', c.brows, 4)],
    low: [line('M35 48L56 54', c.brows, 4), line('M85 47L65 54', c.brows, 4)],
    cocked: [line('M35 50Q45 47 55 51', c.brows, 4), line('M65 42Q75 35 84 42', c.brows, 4)],
  },
  /* The mouth is a little spout that puckers to one side. */
  mouth: {
    rest: [oval(62, 78, 6, 4.6, shade(BODY, 0.4)), oval(63, 78, 3, 2.2, INK)],
    lick: [
      fill('M48 74Q61 81 74 73Q73 86 61 87Q50 86 48 74Z', INK),
      fill('M60 82Q68 78 74 79Q79 88 73 91Q64 93 60 82Z', c.tongue),
    ],
    flat: [oval(68, 78, 6, 3.6, shade(BODY, 0.45)), line('M65 78H71', INK, 2.4)],
    o: [oval(61, 79, 7.4, 7.6, shade(BODY, 0.4)), oval(61.6, 79.4, 4.4, 4.8, INK)],
    gasp: [oval(60, 81, 11, 9.6, INK), oval(60, 86, 6.6, 3.4, c.tongue)],
    smirk: [line('M49 78Q64 84 74 72', INK), line('M72 70Q76 70 77 74', INK, 3)],
    smile: [line('M46 74Q60 88 74 74', INK)],
    wobble: [line('M46 78Q51 72 55 78T64 78T74 77', INK)],
    snore: [oval(62, 78, 6.4, 5, shade(BODY, 0.4)), oval(63, 78.4, 3.8, 3, INK)],
    grin: [
      fill('M45 72Q60 77 75 72Q75 90 60 90Q46 90 45 72Z', INK),
      oval(60, 86, 7.6, 3.6, c.tongue),
    ],
    frown: [line('M52 82Q61 75 71 82', INK)],
  },
  cheeks: [oval(33, 70, 5.6, 4, c.blush), oval(87, 70, 5, 4, c.blush)],
  tears: [
    fill('M37 64C32 71 31 79 35 83C39 84 41 80 41 75Z', c.tears),
    fill('M83 64C88 71 89 79 85 83C81 84 79 80 79 75Z', c.tears),
  ],
});

/** The Budget Octopus. Every shape for a mood, back to front, in the 120 x 120 space. */
export function octopusShapes(mood: GoblinMood): Shape[] {
  return [
    ...part('ears', ARMS[POSE[mood]]),
    ...TORSO,
    ...FACES[mood],
    ...(mood === 'facepalm' ? PALM : []),
    ...(mood === 'asleep' ? zs(98, 22, c.eye) : []),
    ...(mood === 'victory' ? goldChip(105, 32, 13, GOLD) : []),
  ];
}
