import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { POSE, dot, faces, fill, goldChip, line, oval, part, shade, zs } from '../shapeKit';
import type { Look, Pose } from '../shapeKit';
import { astronautChipColor, astronautColor as a } from './tokens';

const GOLD = astronautChipColor.rest;
const INK = a.pupil;
const SUIT = a.ears;
const SUIT_DARK = shade(a.ears);
const SHELL = a.body;
const SHELL_DARK = shade(a.body, 0.24);
const RIM = a.knuckle;
const SKIN_DARK = shade(a.belly, 0.24);

const glove = (x: number, y: number, color: string): Shape[] => [oval(x, y, 7.4, 7, color)];
const ARMS: Record<Pose, Shape[]> = {
  rest: [
    line('M34 98Q18 102 21 113', SUIT, 11),
    line('M86 98Q102 102 99 113', SUIT_DARK, 11),
    ...glove(22, 114, SHELL),
    ...glove(98, 114, SHELL_DARK),
  ],
  up: [
    line('M34 100Q6 92 8 60', SUIT, 11),
    line('M86 100Q114 92 112 60', SUIT_DARK, 11),
    ...glove(8, 52, SHELL),
    ...glove(112, 52, SHELL_DARK),
  ],
  hips: [line('M34 98Q12 98 32 112', SUIT, 10), line('M86 98Q108 98 88 112', SUIT_DARK, 10)],
  shock: [line('M34 100Q10 98 17 76', SUIT, 11), line('M86 100Q110 98 103 76', SUIT_DARK, 11)],
  palm: [line('M86 98Q102 102 99 113', SUIT_DARK, 11), ...glove(98, 114, SHELL_DARK)],
  chip: [],
};

const SUIT_SHAPES: Shape[] = [
  // Boots, then a rounded suit with a chest pack
  oval(47, 115, 11, 5, RIM),
  oval(74, 115, 11, 5, shade(RIM)),
  fill(
    'M30 104C31 92 44 88 60 88C76 88 89 92 90 104C91 113 84 116 74 116L62 116L60 112L58 116L46 116C36 116 29 113 30 104Z',
    SUIT,
  ),
  fill('M78 90C86 93 90 97 90 104C91 113 84 116 74 116L62 116C76 112 82 104 78 90Z', SUIT_DARK),
  fill('M50 101H71Q73 101 73 103V109Q73 111 71 111H50Q48 111 48 109V103Q48 101 50 101Z', SHELL),
  dot(54, 106, 2.2, '#e2504d'),
  dot(60.5, 106, 2.2, GOLD),
  line('M65 104.4H69M65 107.6H69', RIM, 1.8),
];
const ANTENNA: Shape[] = [line('M39 17L31 5', RIM, 3.5), dot(30, 5, 4.6, SUIT)];
const HELMET: Shape[] = [
  oval(60, 91, 26, 6.4, RIM),
  oval(18, 54, 6.4, 12, SUIT),
  oval(102, 54, 6.4, 12, SUIT_DARK),
  fill('M60 9C86 8 103 28 103 53C103 78 84 94 60 94C36 94 17 78 17 53C17 29 35 10 60 9Z', SHELL),
  fill(
    'M84 16C97 24 103 38 103 53C103 78 84 94 60 94C84 90 98 74 98 52C98 36 93 25 84 16Z',
    SHELL_DARK,
  ),
  fill('M60 20C85 20 96 33 96 54C96 77 82 89 60 89C38 89 24 77 24 54C24 33 35 20 60 20Z', RIM),
  fill('M60 24C82 24 92 36 92 54C92 75 79 85 60 85C41 85 28 75 28 54C28 36 38 24 60 24Z', a.belly),
  fill('M82 30C89 36 92 44 92 54C92 75 79 85 60 85C78 80 88 62 82 30Z', SKIN_DARK),
  // Hair that didn't survive the helmet
  fill(
    'M33 42C37 30 46 24 60 24C74 24 84 30 87 42C80 41 74 38 70 32C66 38 61 41 58 34C52 41 42 45 33 42Z',
    a.brows,
  ),
  fill('M58 60C56 65 57 68 61 68C64 68 65 66 64 64', SKIN_DARK),
  oval(38, 69, 1.2, 1, SKIN_DARK),
  oval(42, 71.4, 1.2, 1, SKIN_DARK),
  oval(79, 70, 1.2, 1, shade(a.belly, 0.4)),
];
const VISOR: Shape[] = [
  { kind: 'path', d: 'M34 36Q29 44 30 56', stroke: a.eye, width: 4, opacity: 0.75 },
  { kind: 'path', d: 'M32.6 65L33.6 68', stroke: a.eye, width: 4, opacity: 0.75 },
];

/* Ordinary people eyes: small whites, a colored iris and an upper lash line. */
const IRIS = '#3f7fa8';
const eyes = ({ dx = 0, dy = 0, size = 1, grow = 0 }: Look): Shape[] => [
  ...[46, 75].flatMap((x) => [
    oval(x, 55, 7.6 + grow, 7 + grow, a.eye),
    line(
      `M${x - 7.6 - grow} ${53 - grow * 0.6}Q${x} ${45 - grow} ${x + 7.6 + grow} ${53 - grow * 0.6}`,
      a.brows,
      2.6,
    ),
  ]),
  ...part(
    'pupils',
    [46, 75].flatMap((x) => [
      dot(x + dx * 0.7, 55 + dy * 0.7, 4.6 * size, IRIS),
      dot(x + dx * 0.7, 55 + dy * 0.7, 2.6 * size, INK),
      dot(x + dx * 0.7 - 1.4, 53.4 + dy * 0.7, 1.1, a.eye),
    ]),
  ),
];
const brow = (d: string) => line(d, a.brows, 4);

const FACES = faces({
  eyes,
  lids: [
    fill('M37 55C37 44 55 44 55 55Q46 52 37 55Z', shade(a.belly, 0.12)),
    fill('M66 55C66 44 84 44 84 55Q75 52 66 55Z', shade(a.belly, 0.26)),
    line('M37 55Q46 52 55 55M66 55Q75 52 84 55', a.brows, 2.6),
  ],
  happy: [line('M38 57Q46 47 54 57', INK), line('M67 57Q75 47 83 57', INK)],
  shut: [line('M38 55Q46 61 54 55', INK), line('M67 55Q75 61 83 55', INK)],
  brows: {
    up: [brow('M38 43Q45 37 53 41'), brow('M68 41Q76 37 83 43')],
    worried: [brow('M36 47Q46 45 53 39'), brow('M85 47Q76 45 68 39')],
    low: [brow('M37 46L55 50'), brow('M84 46L66 50')],
    cocked: [brow('M37 48Q46 45 55 49'), brow('M67 42Q77 36 85 43')],
  },
  /* A wide mouth with a gap in the front teeth. */
  mouth: {
    rest: [line('M50 75Q59 79 70 73.6', INK, 3)],
    lick: [
      fill('M47 72Q60 78 73 71Q71 82 60 82Q50 82 47 72Z', INK),
      fill('M60 78Q68 75 73 73Q78 81 72 84Q63 86 60 78Z', a.tongue),
    ],
    flat: [line('M50 77Q58 74.6 70 76', INK, 3)],
    o: [oval(60, 76, 5, 5.6, INK)],
    gasp: [oval(60, 76, 9, 7.6, INK), oval(60, 80, 5.4, 2.8, a.tongue)],
    smirk: [line('M50 76Q62 80 71 70', INK, 3), line('M70 68Q74 69 74 72', INK, 2.4)],
    smile: [line('M46 72Q60 84 74 72', INK, 3)],
    wobble: [line('M47 77Q52 72 56 77T64 77T73 76', INK, 3)],
    snore: [oval(61, 75, 5, 4, INK)],
    grin: [
      fill('M45 71Q60 75 75 71Q74 84 60 84Q46 84 45 71Z', INK),
      fill(
        'M49 72.4Q54 73.6 59 73.6V77.4Q53 77.4 50 76ZM61 73.6Q67 73.6 71 72.4L70 76Q67 77.4 61 77.4Z',
        a.eye,
      ),
    ],
    frown: [line('M50 79Q60 73 70 78', INK, 3)],
  },
  cheeks: [oval(37, 66, 5, 3.6, a.blush), oval(84, 66, 4.6, 3.6, a.blush)],
  tears: [
    fill('M36 60C32 66 32 73 36 77C40 77 41 72 40 67Z', a.tears),
    fill('M85 60C89 66 89 73 85 77C81 77 80 72 81 67Z', a.tears),
  ],
});

/** Breath on the inside of the glass. */
const FOG: Shape[] = [
  fill(
    'M29 66Q36 58 44 64Q52 56 60 63Q69 56 77 64Q86 59 91 66C88 78 77 85 60 85C43 85 32 78 29 66Z',
    '#e6eef6',
    0.82,
  ),
  line('M44 72Q52 68 58 73T72 72', RIM, 2.6),
];

/** The Budget Astronaut. Every shape for a mood, back to front, in the 120 x 120 space. */
export function astronautShapes(mood: GoblinMood): Shape[] {
  return [
    ...part('ears', ANTENNA),
    ...ARMS[POSE[mood]],
    ...SUIT_SHAPES,
    ...HELMET,
    ...FACES[mood],
    ...(mood === 'scandalized'
      ? [...FOG, ...glove(18, 74, SHELL_DARK), ...glove(102, 74, SHELL_DARK)]
      : []),
    ...VISOR,
    ...(mood === 'proud' || mood === 'smug'
      ? [...glove(33, 111, SHELL), ...glove(87, 111, SHELL_DARK)]
      : []),
    ...(mood === 'facepalm'
      ? [
          line('M34 102Q0 92 28 62', SUIT, 11),
          line('M34 50L56 42M34 54L61 52M35 60L56 61', SHELL, 6.4),
          line('M37 55.6L58 57', RIM, 1.6),
          oval(33, 55, 8.6, 10, SHELL),
        ]
      : []),
    ...(mood === 'asleep' ? zs(100, 18, a.eye) : []),
    ...(mood === 'victory'
      ? [
          ...goldChip(60, 13, 12.5, GOLD),
          line('M34 102Q-8 60 40 14', SUIT, 10),
          line('M86 102Q128 60 80 14', SUIT_DARK, 10),
          ...glove(43, 13, SHELL),
          ...glove(77, 13, SHELL_DARK),
        ]
      : []),
  ];
}
