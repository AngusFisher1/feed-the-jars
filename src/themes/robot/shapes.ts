import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { dot, fill, isRaised, line, star, zs } from '../shapeKit';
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
const eyes = (w: number, h: number): Shape[] => [block(LX, EY, w, h, G), block(RX, EY, w, h, G)];
const pupils = (s: number, dx = 0, dy = 0): Shape[] => [
  block(LX + dx, EY + dy, s, s, D),
  block(RX + dx, EY + dy, s, s, D),
];
const chevrons: Shape[] = [line('M36 65 L44 56 L52 65', G, 4), line('M68 65 L76 56 L84 65', G, 4)];
const grin: Shape[] = [
  fill('M45 74 H75 V81 H70 V87 H50 V81 H45 Z', G),
  block(60, 84.5, 12, 5, c.tongue),
];

const ARMS_UP: Shape[] = [
  line('M18 94 L6 80 L6 46', c.knuckle, 8),
  line('M102 94 L114 80 L114 46', c.knuckle, 8),
  // Pincer hands
  line('M1 32 V40 Q6 46 11 40 V32', c.ears, 5),
  line('M109 32 V40 Q114 46 119 40 V32', c.ears, 5),
];
const BASE: Shape[] = [
  // One bent antenna
  line('M46 32 L46 19 L33 12', c.knuckle, 4),
  dot(31, 11, 5.5, c.ears),
  // Side dials
  fill('M8 54 H18 V78 H8 Q5 78 5 75 V57 Q5 54 8 54 Z', c.ears),
  fill('M112 54 H102 V78 H112 Q115 78 115 75 V57 Q115 54 112 54 Z', c.ears),
  // Cabinet, shaded base, feet
  fill('M30 108 H46 V117 H30 Z M74 108 H90 V117 H74 Z', c.knuckle),
  fill(
    'M21 29 H99 Q107 29 107 37 V103 Q107 111 99 111 H21 Q13 111 13 103 V37 Q13 29 21 29 Z',
    c.body,
  ),
  fill('M13 101 H107 V103 Q107 111 99 111 H21 Q13 111 13 103 Z', c.knuckle, 0.55),
  // Screen
  fill('M27 37 H93 Q99 37 99 43 V87 Q99 93 93 93 H27 Q21 93 21 87 V43 Q21 37 27 37 Z', c.knuckle),
  fill('M29 40 H91 Q96 40 96 45 V85 Q96 90 91 90 H29 Q24 90 24 85 V45 Q24 40 29 40 Z', c.belly),
  // Speaker slots and two arcade buttons
  line('M24 99 H44 M24 104 H44', c.knuckle, 2.5),
  dot(82, 101.5, 4, c.ears),
  dot(94, 101.5, 4, c.pupil),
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
  scandalized: [
    ...eyes(21, 22),
    ...pupils(4),
    line('M33 47 L49 43', G, 3),
    line('M87 47 L71 43', G, 3),
    fill('M50 75 H70 V88 H50 Z', G),
    block(60, 85.5, 12, 5, c.tongue),
    { kind: 'text', x: 107, y: 26, size: 26, text: '!', fill: c.ears },
  ],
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
    line('M68 62 H84', G, 4),
    line('M48 85 V80 H72 V85', G, 4),
    line('M17 101 L4 88 L26 70', c.knuckle, 8),
    // Flat metal hand
    fill('M30 50 H56 Q60 50 60 54 V70 Q60 74 56 74 H30 Q26 74 26 70 V54 Q26 50 30 50 Z', c.ears),
    line('M35 54 V66 M43 54 V66 M51 54 V66', c.body, 2.5),
  ],
  victory: [
    star(LX, EY, GOLD, D),
    star(RX, EY, GOLD, D),
    ...grin,
    dot(114, 26, 9, GOLD),
    { kind: 'circle', cx: 114, cy: 26, r: 5, fill: 'none', stroke: '#fffdf5', width: 1.8 },
  ],
};

/** The Budget Robot. Every shape for a mood, back to front, in the 120 x 120 space. */
export function robotShapes(mood: GoblinMood): Shape[] {
  return [...(isRaised(mood) ? ARMS_UP : []), ...BASE, ...FACES[mood]];
}
