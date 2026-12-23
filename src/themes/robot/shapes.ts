import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { POSE, dot, fill, goldChip, light, line, part, shade, zs } from '../shapeKit';
import type { Pose } from '../shapeKit';
import { robotChipColor, robotColor as c } from './tokens';

const GOLD = robotChipColor.rest;

/** Pixel-square block, centered on x, y. */
const block = (x: number, y: number, w: number, h: number, color: string): Shape =>
  fill(`M${x - w / 2} ${y - h / 2} h${w} v${h} h${-w} Z`, color);

const LX = 44;
const RX = 76;
const EY = 61;
const MY = 81;
const G = c.eye;
const D = c.pupil;
const METAL = c.knuckle;
const METAL_DARK = shade(c.knuckle);
const eyes = (w: number, h: number): Shape[] =>
  part('eyes', [block(LX, EY, w, h, G), block(RX, EY, w, h, G)]);
const pupils = (s: number, dx = 0, dy = 0): Shape[] =>
  part('pupils', [block(LX + dx, EY + dy, s, s, D), block(RX + dx, EY + dy, s, s, D)]);
const chevrons: Shape[] = [line('M36 65 L44 56 L52 65', G, 4), line('M68 65 L76 56 L84 65', G, 4)];
const grin: Shape[] = [
  fill('M45 74 H75 V81 H70 V87 H50 V81 H45 Z', G),
  block(60, 84.5, 12, 5, c.tongue),
];

/** Pincer hands. */
const pincer = (x: number, y: number, color: string): Shape[] => [
  line(`M${x - 5} ${y - 7}V${y}Q${x} ${y + 6} ${x + 5} ${y}V${y - 7}`, color, 5),
];
const ARMS: Record<Pose, Shape[]> = {
  rest: [
    line('M16 88L6 96L6 106', METAL, 7),
    line('M104 88L114 96L114 106', METAL_DARK, 7),
    line('M1 116V109Q6 104 11 109V116', c.ears, 5),
    line('M109 116V109Q114 104 119 109V116', shade(c.ears), 5),
  ],
  up: [
    line('M18 94L6 80L6 46', METAL, 7),
    line('M102 94L114 80L114 46', METAL_DARK, 7),
    ...pincer(6, 39, c.ears),
    ...pincer(114, 39, shade(c.ears)),
  ],
  hips: [line('M16 80L3 90L18 100', METAL, 7), line('M104 80L117 90L102 100', METAL_DARK, 7)],
  shock: [
    line('M16 92L4 84L8 62', METAL, 7),
    line('M104 92L116 84L112 62', METAL_DARK, 7),
    ...pincer(8, 54, c.ears),
    ...pincer(112, 54, shade(c.ears)),
  ],
  palm: [
    line('M104 88L114 96L114 106', METAL_DARK, 7),
    line('M109 116V109Q114 104 119 109V116', shade(c.ears), 5),
  ],
  chip: [
    line('M16 94L4 70L10 30L44 16', METAL, 7),
    line('M104 94L116 70L110 30L76 16', METAL_DARK, 7),
  ],
};
const ANTENNA: Shape[] = part('ears', [
  // Bent, from an old argument
  line('M46 32L46 19L33 12', c.knuckle, 4),
  dot(31, 11, 5.5, c.ears),
  dot(29.4, 9.4, 1.8, light(c.ears)),
]);
const BASE: Shape[] = [
  // Side dials
  fill('M8 54H18V78H8Q5 78 5 75V57Q5 54 8 54Z', c.ears),
  fill('M112 54H102V78H112Q115 78 115 75V57Q115 54 112 54Z', shade(c.ears)),
  // Feet, then a cabinet that has been dropped once
  fill('M30 108H46V117H30Z', METAL),
  fill('M74 108H90V117H74Z', METAL_DARK),
  fill('M21 29H98Q106 30 107 38V103Q107 111 99 111H21Q13 111 13 103V37Q13 29 21 29Z', c.body),
  fill(
    'M96 29H98Q106 30 107 38V103Q107 111 99 111H21Q15 111 13.6 105H92Q99 104 99 97V40Q99 32 96 29Z',
    shade(c.body),
  ),
  line('M18 42V37Q18 34 22 34H33', light(c.body, 0.8), 3.4),
  // Screen
  fill('M27 37H91Q97 37 97 43V87Q97 93 91 93H27Q21 93 21 87V43Q21 37 27 37Z', METAL),
  fill('M29 40H89Q94 40 94 45V85Q94 90 89 90H29Q24 90 24 85V45Q24 40 29 40Z', c.belly),
  fill('M31 43H46L34 54H28V46Q28 43 31 43Z', '#2b4152'),
  // Speaker slots, two arcade buttons and a patch
  line('M24 97.5H44M24 102.5H44', METAL, 2.5),
  dot(80, 99.4, 3.8, c.ears),
  dot(90, 99.4, 3.8, c.pupil),
  fill('M55 96L68 95L69 102L56 103Z', METAL),
  dot(57.6, 98, 0.9, METAL_DARK),
  dot(66.4, 97.4, 0.9, METAL_DARK),
];
/** The screen when something has gone badly wrong. */
const ERROR: Shape[] = [
  fill('M29 40H89Q94 40 94 45V85Q94 90 89 90H29Q24 90 24 85V45Q24 40 29 40Z', '#8f1f4d'),
  line('M37 52L51 66M51 52L37 66M69 52L83 66M83 52L69 66', '#fffdf5', 5),
  fill('M50 75H54V71H58V75H62V71H66V75H70V83H66V79H62V83H58V79H54V83H50Z', '#fffdf5'),
];

const FACES: Record<GoblinMood, Shape[]> = {
  neutral: [...eyes(14, 16), ...pupils(6, 1, 1), line(`M51 ${MY} H69`, G, 4)],
  hungry: [
    ...eyes(14, 16),
    ...pupils(6, 0, -5),
    line('M36 48 L50 45', G),
    line('M84 48 L70 45', G),
    // An empty coin slot
    fill('M44 75 H76 V87 H44 Z', G),
    block(60, 81, 24, 4, D),
  ],
  suspicious: [
    block(LX, EY + 2, 16, 7, G),
    block(RX, EY + 2, 16, 7, G),
    block(LX + 4, EY + 2, 5, 7, D),
    block(RX + 4, EY + 2, 5, 7, D),
    line('M34 53 H54', G),
    line('M66 53 H86', G),
    line('M52 82 H68', G, 4),
  ],
  impressed: [
    ...eyes(18, 20),
    ...pupils(8),
    block(LX + 3, EY - 3, 3, 3, G),
    block(RX + 3, EY - 3, 3, 3, G),
    line('M37 45 H51', G, 3),
    line('M69 45 H83', G, 3),
    block(60, 82, 9, 9, G),
  ],
  scandalized: ERROR,
  smug: [
    line('M36 62 H52', G, 5),
    line('M68 62 H84', G, 5),
    line('M36 51 H52', G, 3),
    line('M68 47 H84', G, 3),
    line('M48 83 H64 V78 H72', G, 4),
  ],
  proud: [
    ...chevrons,
    block(32, 76, 9, 6, c.blush),
    block(88, 76, 9, 6, c.blush),
    line('M46 77 V83 H74 V77', G, 4),
  ],
  tears: [
    ...chevrons,
    block(38, 73, 5, 6, c.tears),
    block(38, 82, 5, 6, c.tears),
    block(82, 73, 5, 6, c.tears),
    block(82, 82, 5, 6, c.tears),
    line('M48 80 L52 84 L56 80 L60 84 L64 80 L68 84 L72 80', G),
  ],
  asleep: [
    line('M37 63 H51', G, 4),
    line('M69 63 H83', G, 4),
    block(60, 82, 7, 5, G),
    ...zs(94, 22, '#fffdf5'),
  ],
  cheering: [...chevrons, ...grin],
  facepalm: [
    line('M68 62H84', G, 4),
    line('M48 85V80H72V85', G, 4),
    // Static
    line('M30 46H52M64 46H88M30 87H42M78 74H90', '#3d6a7c', 2.4),
    line('M17 101L2 88L24 70', METAL, 8),
    // Flat metal hand with three fingers
    line('M32 52H58M32 61H62M32 70H56', c.ears, 7),
    fill('M24 47H34Q38 47 38 51V71Q38 75 34 75H24Q20 75 20 71V51Q20 47 24 47Z', c.ears),
    line('M40 56.6H57M40 65.6H57', shade(c.ears), 2),
  ],
  victory: [...chevrons, ...grin],
};

/** The Budget Robot. Every shape for a mood, back to front, in the 120 x 120 space. */
export function robotShapes(mood: GoblinMood): Shape[] {
  return [
    ...ANTENNA,
    ...ARMS[POSE[mood]],
    ...BASE,
    ...FACES[mood],
    ...(mood === 'proud' || mood === 'smug'
      ? [...pincer(20, 104, c.ears), ...pincer(100, 104, shade(c.ears))]
      : []),
    ...(mood === 'victory'
      ? [
          ...goldChip(60, 14, 13, GOLD),
          line('M40 8H46V20H40', c.ears, 4.4),
          line('M80 8H74V20H80', shade(c.ears), 4.4),
        ]
      : []),
  ];
}
