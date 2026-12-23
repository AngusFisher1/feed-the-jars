import { goblinColor, goblinTones } from '../styles/tokens';
import type { GoblinMood, Shape, ShapePart } from './goblinShapes';

/*
 * The Budget Goblin: one big lump with floppy ears and an underbite. The light comes from the
 * upper left, so his right side (ours) is drawn in the shade colors. See docs/art-direction.md.
 */
const g = { ...goblinColor, ...goblinTones };
const INK = g.pupil;
const GOLD = '#f2c94c';

const line = (d: string, color: string = INK, width = 3): Shape => ({
  kind: 'path',
  d,
  stroke: color,
  width,
  join: 'round',
});
const fill = (d: string, color: string): Shape => ({ kind: 'path', d, fill: color });
const oval = (cx: number, cy: number, rx: number, ry: number, color: string): Shape => ({
  kind: 'ellipse',
  cx,
  cy,
  rx,
  ry,
  fill: color,
});
const dot = (cx: number, cy: number, r: number, color: string, opacity?: number): Shape => ({
  kind: 'circle',
  cx,
  cy,
  r,
  fill: color,
  opacity,
});

const part = (name: ShapePart, shapes: Shape[]): Shape[] =>
  shapes.map((s) => ({ ...s, part: name }));

/* ---------- Ears ---------- */

const leftEar = {
  flop: [
    fill('M36 34C26 16 9 16 3 32C-1 46 3 62 9 70C17 66 21 56 24 50C28 46 33 44 38 46Z', g.body),
    fill(
      'M31 33C24 23 13 24 9 35C6 45 8 54 10 60C15 55 17 48 21 44C25 40 30 39 33 40Z',
      g.innerEar,
    ),
  ],
  up: [
    fill('M38 34C31 18 19 4 7 2C1 16 4 36 14 46C22 51 31 50 38 47Z', g.body),
    fill('M32 34C26 22 18 13 11 10C8 21 11 33 18 40C23 43 28 42 33 41Z', g.innerEar),
  ],
  back: [
    fill('M38 35C27 31 12 38 1 51C9 62 24 61 38 51Z', g.body),
    fill('M33 40C25 38 15 43 8 51C15 56 25 54 33 48Z', g.innerEar),
  ],
};
/** The right ear has a bite out of it. */
const rightEar = {
  flop: [
    fill(
      'M82 32C90 12 107 8 117 18C120 30 117 44 111 53L105 49L105 58C99 54 97 50 94 48C90 45 86 44 81 45Z',
      g.shade,
    ),
    fill(
      'M88 32C94 20 104 16 111 22C112 30 111 37 108 43L103 40L101 47C97 42 92 40 87 40Z',
      g.innerEar,
    ),
  ],
  up: [
    fill('M81 33C87 15 99 2 112 1C119 14 118 27 112 35L106 32L106 41C98 48 89 49 81 47Z', g.shade),
    fill(
      'M87 35C91 22 100 11 109 8C111 17 110 24 108 29L102 27L101 36C97 41 91 42 87 41Z',
      g.innerEar,
    ),
  ],
  back: [
    fill('M81 34C93 30 108 36 119 48L111 49L113 56C102 61 90 57 81 50Z', g.shade),
    fill('M87 39C96 37 105 41 111 45L105 47L106 52C98 54 91 52 87 48Z', g.innerEar),
  ],
  folded: [
    fill(
      'M81 32C94 21 109 27 111 44C112 58 107 69 101 75C94 69 94 57 92 51C89 47 85 46 81 46Z',
      g.deep,
    ),
    fill('M83 34C94 26 105 31 107 43C99 40 92 43 88 48C86 46 84 45 82 45Z', g.shade),
  ],
};

/* ---------- Body ---------- */

const BODY: Shape[] = [
  oval(42, 115, 11, 5, g.shade),
  oval(79, 115, 11, 5, g.deep),
  fill(
    'M34 48C32 26 46 15 60 15C76 15 88 27 87 48C99 64 102 98 91 111C80 118 40 118 29 111C18 98 21 64 34 48Z',
    g.body,
  ),
  fill(
    'M87 48C99 64 102 98 91 111C80 118 40 118 29 111C54 115 78 108 83 88C87 70 78 58 80 26C85 32 87 40 87 48Z',
    g.shade,
  ),
  line('M41 34C43 26 49 21.6 55 20.6', g.belly, 4),
  fill(
    'M36 96C38 84 50 80 60 80C71 80 80 86 80 97C80 108 70 113 58 113C46 113 36 108 36 96Z',
    g.belly,
  ),
  oval(37, 57, 2, 1.7, g.shade),
  oval(84, 56, 1.7, 1.5, g.deep),
  oval(34, 61, 1.2, 1, g.shade),
];

const NOSE: Shape[] = [
  fill('M58 40C55 48 50 51 51 57C52 63 62 64 66 60C70 55 65 48 64 40Z', g.belly),
  fill('M64 40C65 48 70 55 66 60C62 64 55 63 52 60C59 60 62 56 61 50C60 46 61 43 61 40Z', g.shade),
  oval(57, 59, 2, 1.4, g.deep),
];

/* ---------- Eyes: the left one is bigger. ---------- */

const L = { x: 46, y: 42, rx: 12.5, ry: 13 };
const R = { x: 74, y: 40, rx: 9.5, ry: 10 };

/** Open eyes. `dx`, `dy` aim the pupils; `size` scales them. */
function eyes(dx = 0, dy = 0, size = 1, grow = 0): Shape[] {
  const whites = [L, R].map((e) => oval(e.x, e.y, e.rx + grow, e.ry + grow, g.eye));
  const pupils = [L, R].flatMap((e, i) => {
    const r = (i ? 4.8 : 6.2) * size;
    const [x, y] = [e.x + dx * (i ? 0.8 : 1), e.y + dy];
    return [
      oval(x, y, r, r * 1.08, INK),
      ...(size > 0.6 ? [dot(x - r * 0.35, y - r * 0.4, r * 0.3, g.eye)] : []),
    ];
  });
  return [...part('eyes', whites), ...part('pupils', pupils)];
}
const LIDS: Shape[] = [
  fill('M32.5 39C35 25 57 25 59 40C51 35 41 35 32.5 39Z', g.shade),
  fill('M63.5 37C66 27 82 27 84 38C78 34.6 70 34.6 63.5 37Z', g.deep),
];
const LIDS_LOW: Shape[] = [
  fill('M32.4 43C33 24 58 24 59.6 43C50 40.6 41 40.6 32.4 43Z', g.shade),
  fill('M63.4 41C64 26 83.6 26 84.6 41C78 39 70 39 63.4 41Z', g.deep),
];
const LIDS_UNDER: Shape[] = [
  fill('M33 47C40 50 52 50 59 47C57 59 35 59 33 47Z', g.shade),
  fill('M64 44.6C70 47 78 47 84 44.6C82 53.6 66 53.6 64 44.6Z', g.deep),
];
const HAPPY_EYES: Shape[] = [
  line('M35 45Q46 30 57 45', INK, 3.6),
  line('M65.5 43Q74 31 83 43', INK, 3.6),
];
const SHUT_EYES: Shape[] = [
  fill('M34 40C36 28 56 28 58 40C57 50 35 50 34 40Z', g.shade),
  fill('M64.6 39C66 29 82 29 83.6 39C82 47 66 47 64.6 39Z', g.deep),
  line('M34 42Q46 50 58 42'),
  line('M64.6 40Q74 47 83.6 40'),
];
const BLUSH: Shape[] = [dot(36, 57, 5.5, g.blush, 0.6), dot(83, 55, 5, g.blush, 0.5)];

/* ---------- Mouths ---------- */

const tooth = (x: number, y: number, h: number, w = 6): Shape =>
  fill(`M${x} ${y}L${x + w * 0.35} ${y - h}L${x + w} ${y + 0.6}Z`, g.eye);

const GRUMP: Shape[] = [
  fill('M31 66C40 60 47 66 60 67C73 67 80 60 89 65C93 76 80 84 60 84C40 84 27 77 31 66Z', g.body),
  fill(
    'M89 65C93 76 80 84 60 84C52 84 45 83 40 81C60 82 77 78 80 64C83 63 86 63.6 89 65Z',
    g.shade,
  ),
  line('M33 67C41 61 48 67.4 60 68C72 68 79 61 88 66'),
  tooth(43, 66, 9.6, 8),
  tooth(74, 66.6, 6.6),
];
const JAW_UP: Shape[] = [
  fill('M31 63C40 72 50 74 60 74C72 74 82 70 89 61C95 76 80 85 60 85C40 85 26 77 31 63Z', g.body),
  fill('M89 61C95 76 80 85 60 85C52 85 45 84 40 82C60 83 77 79 81 67C84 65 87 63 89 61Z', g.shade),
];
const SMILE: Shape[] = [
  ...JAW_UP,
  line('M34 64C42 72 51 74.6 60 74.6C71 74.6 80 71 87 62'),
  tooth(43, 71.6, 8.6, 7.4),
  tooth(73, 72.8, 6, 5.6),
];
const GRIN: Shape[] = [
  ...JAW_UP,
  fill('M35 64C44 67.6 76 67.6 86 62C86 76 76 82 61 82C46 82 36 76 35 64Z', INK),
  fill('M48 79C52 73.6 69 73.6 74 78.6C67 83 54 83 48 79Z', g.tongue),
  fill('M42 76.6L46 69.4L51 80.4C47.6 79.8 44.6 78.4 42 76.6Z', g.eye),
  fill('M73 80L77 73L80.6 76.4C78.6 78 76 79.2 73 80Z', g.eye),
];

/* ---------- Arms and hands ---------- */

/** A hand with three thick fingers. `dir` 1 points them down, -1 up. */
function hand(x: number, y: number, dir: 1 | -1, color: string, shade: string, s = 1): Shape[] {
  const f = (dx: number, dy: number, tx: number, c: string) =>
    line(`M${x + dx * s} ${y}L${x + tx * s} ${y + dy * s * dir}`, c, 5.4 * s);
  return [
    f(-4, 7, dir < 0 ? -7.5 : -5, color),
    f(4.4, 6.6, dir < 0 ? 7.5 : 4.6, shade),
    f(0, dir < 0 ? 10 : 8.4, 0, color),
    oval(x, y, 7 * s, 5.4 * s, color),
  ];
}
const GARTERS: Shape[] = [
  line('M20.6 90C24 90 28 92 30 94.6', g.garter, 4),
  line('M101 91C98 91 94 92.6 92 95', g.garterShade, 4),
];
const LEFT_REST: Shape[] = [
  line('M28 84C18 94 20 104 34 102', g.body, 10),
  GARTERS[0]!,
  ...hand(39, 99, 1, g.shade, g.deep),
];
const RIGHT_REST: Shape[] = [
  line('M94 84C104 94 101 105 86 103', g.shade, 10),
  GARTERS[1]!,
  ...hand(82, 100, 1, g.body, g.shade),
];
const REST = [...LEFT_REST, ...RIGHT_REST];
const REACH: Shape[] = [
  line('M27 86C16 92 14 96 20 98', g.body, 10),
  line('M95 86C106 92 107 96 101 98', g.shade, 10),
  ...hand(24, 95, -1, g.body, g.shade, 1.35),
  ...hand(97, 95, -1, g.shade, g.deep, 1.35),
];
const FOLDED: Shape[] = [
  line('M94 82C104 92 98 101 84 99L48 94', g.shade, 10),
  line('M27 82C17 93 23 102 38 100L74 92', g.body, 10),
  line('M20.6 89C24 89 28 91 29.6 94', g.garter, 4),
  line('M101 89C98 89 94.6 91 93 94', g.garterShade, 4),
  line('M74 92L80 87.6', g.body, 5),
  line('M75 94L82 92.6', g.body, 5),
  line('M75 96L81 97.4', g.body, 5),
];
const HIPS: Shape[] = [
  line('M27 78C8 82 6 94 27 98', g.body, 9.5),
  line('M95 78C114 82 115 94 95 98', g.shade, 9.5),
  line('M10 83.6C13 84.6 16 87 16.6 90', g.garter, 4),
  line('M111.6 83.6C108.6 84.6 106 87 105.4 90', g.garterShade, 4),
  oval(30, 98, 6.4, 5, g.shade),
  oval(92, 98, 6.4, 5, g.deep),
];
const ARMS_UP: Shape[] = [
  line('M26 84C10 76 5 62 8 50', g.body, 10),
  line('M96 84C111 76 115 62 112 50', g.shade, 10),
  line('M4.6 63C8 64.6 11 64.6 14 63', g.garter, 4),
  line('M106 63C109 64.6 112 64.6 115.4 63', g.garterShade, 4),
  ...hand(9, 46, -1, g.body, g.shade),
  ...hand(111, 46, -1, g.shade, g.deep),
];
const HOLD_CHIP: Shape[] = [
  line('M26 84C2 66 4 26 40 13', g.body, 9.5),
  line('M96 84C119 66 116 26 80 13', g.shade, 9.5),
  line('M6 56C9 57.6 12.6 57.6 15.6 56', g.garter, 4),
  line('M105 56C108 57.6 111.6 57.6 114.6 56', g.garterShade, 4),
  dot(60, 15.6, 13.4, '#c49a24'),
  dot(60, 13.6, 13.4, GOLD),
  ...[0, 1, 2, 3, 4, 5].map((i) => {
    const at = (r: number, a: number) =>
      `${(60 + r * Math.cos(a)).toFixed(1)} ${(13.6 + r * Math.sin(a)).toFixed(1)}`;
    const a = (i * Math.PI) / 3 + 0.3;
    return fill(
      `M${at(13.4, a)}L${at(13.4, a + 0.4)}L${at(9.6, a + 0.4)}L${at(9.6, a)}Z`,
      '#fbf6e8',
    );
  }),
  dot(60, 13.6, 7.4, '#ffe08a'),
  dot(60.6, 14.2, 6.8, GOLD),
  ...[-3.6, 0.8, 5].flatMap((dy) => [
    line(`M43 ${13 + dy}L50 ${13 + dy}`, g.body, 4.6),
    line(`M77 ${13 + dy}L70 ${13 + dy}`, g.shade, 4.6),
  ]),
];

/* ---------- Moods ---------- */

const head = (left: Shape[], right: Shape[]) => [...part('ears', [...left, ...right]), ...BODY];
const FLOP = head(leftEar.flop, rightEar.flop);

export const DRAWINGS: Record<GoblinMood, Shape[]> = {
  /** Sizing you up. */
  neutral: [...FLOP, ...eyes(4, 2), ...LIDS, ...NOSE, ...GRUMP, ...REST],
  /** Eager, not angry. */
  hungry: [
    ...head(leftEar.up, rightEar.up),
    ...eyes(1, 4, 1.12),
    line('M35 25Q44 19 54 24', g.deep, 3.6),
    line('M67 23Q75 18.6 83 24', g.deep, 3.6),
    ...NOSE,
    ...SMILE,
    fill('M58 74.4C64 75 70 74 75 72C78 81 74 87.6 67.6 87.6C61 87.6 57.6 82 58 74.4Z', g.tongue),
    line('M67 77L67.6 82', '#b9505a', 1.8),
    ...REACH,
  ],
  suspicious: [
    ...head(leftEar.flop, rightEar.up),
    ...eyes(6, 3, 0.9),
    ...LIDS_LOW,
    ...LIDS_UNDER,
    line('M34 31L57 36', g.deep, 4),
    line('M64.6 34L84 27', g.deep, 4),
    ...NOSE,
    ...JAW_UP,
    line('M45 72.6C52 70 66 73 77 67.6'),
    tooth(50, 72, 7.4, 6.6),
    ...REST,
  ],
  impressed: [
    ...head(leftEar.up, rightEar.up),
    ...eyes(0, 0, 1.05, 1),
    line('M35 23Q45 15.6 55 21', g.deep, 3.6),
    line('M66 21Q75 15.6 83 23', g.deep, 3.6),
    ...NOSE,
    oval(61, 74, 7, 7.6, INK),
    oval(61, 78.4, 4.4, 2.6, g.tongue),
    ...REST,
  ],
  scandalized: [
    ...head(leftEar.back, rightEar.back),
    ...eyes(0, 0, 0.45, 2.4),
    line('M33 27L53 20.6', g.deep, 4),
    line('M67 20L85 26', g.deep, 4),
    ...NOSE,
    fill('M45 68C50 64.6 72 64.6 77 68C80 80 72 88 61 88C50 88 42 80 45 68Z', INK),
    fill('M50 83C54 77.6 68 77.6 72 83C67 88.6 55 88.6 50 83Z', g.tongue),
    tooth(47, 80, 7, 6),
    ...LEFT_REST,
    line('M94 86C104 97 92 105 74 101', g.shade, 10),
    line('M100.6 92C97.6 92 94 93.4 92 96', g.garterShade, 4),
    line('M70 99L58 94', g.deep, 5.2),
    line('M70 101L56 100', g.deep, 5.2),
    line('M70 103L59 106', g.deep, 5.2),
    oval(72, 101, 6.6, 6, g.deep),
  ],
  smug: [
    ...FLOP,
    ...eyes(4, 4, 0.9),
    ...LIDS_LOW,
    line('M34 30Q46 24 57 31', g.deep, 3.6),
    line('M65 24Q75 17 85 25', g.deep, 3.6),
    ...NOSE,
    ...JAW_UP,
    line('M40 72C52 77 74 77 87 60'),
    tooth(74, 72.4, 7, 6.4),
    ...FOLDED,
  ],
  proud: [...FLOP, ...HAPPY_EYES, ...BLUSH, ...NOSE, ...SMILE, ...HIPS],
  tears: [
    ...FLOP,
    ...HAPPY_EYES,
    fill('M37 47C32 56 31 68 34 74C38 76 41 72 40.6 64C40.4 58 40 52 41 47Z', g.tears),
    fill('M84 45C89 53 90 62 87 68C83 69 81.4 64 82 58C82.4 53 81 49 80.6 45Z', g.tears),
    ...NOSE,
    ...JAW_UP,
    line('M40 70C44 76 48 70 52 74C56 78 60 71 64 74.6C68 78 72 70 76 73C79 75 81 71 83 68'),
    ...LEFT_REST,
    line('M96 88C112 84 112 66 97 54', g.shade, 9.5),
    line('M105.6 79C107 76 110 74.6 113 75', g.garterShade, 4),
    line('M95 53L87 47', g.deep, 5),
    line('M94 56L85 52.6', g.deep, 5),
    oval(96, 54, 6, 5.6, g.deep),
  ],
  asleep: [
    ...head(leftEar.flop, rightEar.folded),
    ...SHUT_EYES,
    ...NOSE,
    oval(62, 73, 8, 5.6, INK),
    oval(63, 76, 4.6, 2, g.tongue),
    fill('M69.6 74C73 77 74.6 83 72.6 86.4C70 88 68.4 85 68.6 81Z', g.tears),
    ...REST,
    { kind: 'text', x: 92, y: 18, size: 16, text: 'Z', fill: '#f6f1e3' },
    { kind: 'text', x: 105, y: 6, size: 11, text: 'z', fill: '#f6f1e3' },
  ],
  cheering: [
    ...head(leftEar.up, rightEar.up),
    ...HAPPY_EYES,
    ...BLUSH,
    ...NOSE,
    ...GRIN,
    ...ARMS_UP,
  ],
  facepalm: [
    ...head(leftEar.back, rightEar.flop),
    ...eyes(2, 3, 0.9),
    ...LIDS_LOW,
    line('M65 30L84 32', g.deep, 4),
    ...NOSE,
    ...GRUMP,
    ...RIGHT_REST,
    line('M27 88C8 84 8 62 26 52', g.body, 10),
    line('M7.6 72C11 71 15 72 17 74', g.garter, 4),
    line('M33 41L52 31', g.belly, 6.6),
    line('M34 47L59 42', g.belly, 6.6),
    line('M33 54L55 54.4', g.belly, 6.6),
    oval(31, 48, 9, 11.5, g.belly),
  ],
  victory: [
    ...head(leftEar.up, rightEar.up),
    ...HAPPY_EYES,
    ...BLUSH,
    ...NOSE,
    ...GRIN,
    ...HOLD_CHIP,
  ],
};

/** Wide awake and pointing at the jars, for the end of the welcome page. */
export const POINTING: Shape[] = [
  ...head(leftEar.up, rightEar.up),
  ...eyes(5, 1, 1.05, 1),
  line('M35 23Q45 15.6 55 21', g.deep, 3.6),
  line('M66 21Q75 15.6 83 23', g.deep, 3.6),
  ...NOSE,
  ...GRIN,
  ...LEFT_REST,
  line('M94 84Q108 86 122 72', g.shade, 10),
  line('M101 80.6C101.6 83.6 102.4 87 104 89.6', g.garterShade, 4),
  line('M124 70L138 61', g.shade, 5.6),
  line('M124 73L130 76', g.deep, 5.6),
  oval(123, 71.6, 7, 6, g.shade),
];

/** Pushing something shut with both hands. */
export const PUSHING: Shape[] = [
  ...head(leftEar.flop, rightEar.back),
  ...eyes(-5, 1, 0.9),
  ...LIDS_LOW,
  line('M34 31L57 36', g.deep, 4),
  line('M64.6 34L84 27', g.deep, 4),
  ...NOSE,
  ...SMILE,
  line('M94 86Q70 104 20 98', g.shade, 10),
  line('M28 82Q14 82 4 84', g.body, 10),
  oval(0, 84, 6.4, 7.4, g.body),
  oval(14, 98, 6.4, 7.4, g.shade),
];
