import type { BadgeId } from '../logic/badges';

/** One flat piece of a pin. Pieces in `shape` make its outline, so they also get the gold edge. */
export interface PinPiece {
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
}
export interface Pin {
  shape: PinPiece[];
  detail: PinPiece[];
}

const INK = '#2c3a36';
const PAPER = '#fbf6e8';
const GOLD = '#f2c94c';
const GOLD_DARK = '#b98a2c';
const round = (x: number, y: number, r: number) =>
  `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
const f = (d: string, fill: string): PinPiece => ({ d, fill });
const l = (d: string, stroke: string, width = 3): PinPiece => ({ d, stroke, width });

/** Enamel pins, one per badge, in a 100 x 100 space. Each shows what the badge is for. */
export const PINS: Record<BadgeId, Pin> = {
  /** A padlocked acorn. */
  paidYourselfFirst: {
    shape: [
      f('M46 6L55 5L55 18H46Z', '#6b4329'),
      f('M24 42C24 70 42 84 50 93C59 84 77 70 77 42Z', '#d2954c'),
      f('M15 44C14 24 33 14 50 14C68 14 86 24 86 43C70 51 32 51 15 44Z', '#7d4d2d'),
    ],
    detail: [
      f('M62 47C62 68 56 82 50 93C59 84 77 70 77 45Z', '#a96f35'),
      l('M25 34Q32 24 44 21', '#b07a4d', 4),
      l('M43 62V56Q43 50 50 50Q57 50 57 56V62', '#dfe6e4', 4),
      f('M37 61H63V78Q50 82 37 78Z', GOLD),
      f('M56 61H63V78L56 80Z', GOLD_DARK),
      f(round(49, 69, 3), INK),
    ],
  },
  /** A hammer through a bill. */
  debtSmasher: {
    shape: [
      f('M8 38L78 24L88 66L18 82Z', '#8fbf7f'),
      f('M30 90L58 32L67 36L40 95Z', '#c98a45'),
      f('M42 10L84 30L75 50L33 30Z', '#59656e'),
    ],
    detail: [
      l('M17 44L36 40M74 56L82 54M22 74L32 72', '#4f8553', 3.4),
      f('M59 38L67 36L40 95L35 92Z', '#96602f'),
      f('M42 10L51 14.4L42 34.4L33 30Z', '#39444c'),
      l('M56 21L76 30.6', '#93a2ab', 3.6),
      l('M66 58L76 48L72 66L86 62', PAPER, 3),
    ],
  },
  /** A pie with its fifth set aside. */
  twentyClub: {
    shape: [
      f('M46 54L46 16A38 38 0 1 0 82.2 42.3Z', '#3d74c9'),
      f('M55 45L55 7A38 38 0 0 1 91.2 33.3Z', GOLD),
    ],
    detail: [
      f('M46 54L82.2 42.3A38 38 0 0 1 30 88.4Z', '#28539c'),
      l('M17 44Q22 30 34 24', '#86aee6', 4.4),
      f('M55 45L80 18A38 38 0 0 1 91.2 33.3Z', GOLD_DARK),
    ],
  },
  /** A penny dead center on the target. */
  centsPerfect: {
    shape: [
      f('M50 8C76 7 93 27 92 51C92 76 74 92 50 92C25 92 8 75 8 50C8 26 26 9 50 8Z', '#d2453f'),
    ],
    detail: [
      f(
        'M74 16C86 24 92 37 92 51C92 76 74 92 50 92C70 88 82 72 82 50C82 36 80 25 74 16Z',
        '#9c2f3a',
      ),
      f(round(50, 50, 30), PAPER),
      f(round(50, 50, 21), '#d2453f'),
      f(round(51, 52, 12.6), '#96562f'),
      f(round(50, 50, 12.6), '#d98a4e'),
      l('M43 46Q46 41 51 41', '#f6c08a', 3),
    ],
  },
  /** Two homes on one level scale. */
  balancedHousehold: {
    shape: [
      f('M46 14H55V80H46Z', '#7a63d8'),
      f('M28 82Q50 70 73 82V90H28Z', '#7a63d8'),
      f('M12 24L89 23L89 31L12 32Z', '#8f7bea'),
      f('M5 56H41Q38 72 23 72Q8 72 5 56Z', '#5638b8'),
      f('M60 56H96Q93 72 78 72Q63 72 60 56Z', '#5638b8'),
      f('M12 56V44L23 34L34 44V56Z', '#ff8a65'),
      f('M67 56V44L78 34L89 44V56Z', '#4fc3f7'),
    ],
    detail: [
      f('M50.6 14H55V80H50.6Z', '#5638b8'),
      f('M20 56V48H26V56Z', INK),
      f('M75 56V48H81V56Z', INK),
      f(round(50.5, 15, 6), GOLD),
    ],
  },
  /** A cat turning out its empty pockets. */
  catTaxEvader: {
    shape: [
      f('M30 48C22 60 24 84 30 93H70C77 84 78 60 71 48Z', '#8d6e63'),
      f('M24 9L39 20Q50 16 62 20L77 8Q82 30 78 40Q68 56 50 56Q31 56 23 40Q19 26 24 9Z', '#a78478'),
      f('M27 66L8 72L14 88L30 80Z', PAPER),
      f('M74 66L92 71L87 88L71 80Z', PAPER),
    ],
    detail: [
      f('M62 54C68 66 68 82 62 93H70C77 84 78 60 71 48Z', '#6d5148'),
      f('M34 34Q39 28 44 34Q39 40 34 34ZM57 34Q62 28 67 34Q62 40 57 34Z', INK),
      f('M47 41H54L50.6 45Z', '#e58a96'),
      l('M50.6 45Q46 50 42 47M50.6 45Q55 50 59 47', INK, 2.4),
      l('M13 77L25 73M88 77L76 73', '#c9bfa4', 2.4),
      l('M42 66Q50 70 58 66', '#6d5148', 3),
    ],
  },
  /** A house that only takes up half. */
  needsFirst: {
    shape: [
      f('M20 46H80V90H20Z', '#ffb191'),
      f('M6 50L49 10L64 23V13H76V34L95 50L88 57L50 24L13 57Z', '#c4473d'),
    ],
    detail: [
      f('M20 68H80V90H20Z', '#e06a48'),
      f('M66 46H80V90H66Z', '#b94f3a'),
      f('M42 90V70Q50 62 58 70V90Z', INK),
      f('M27 54H40V65H27ZM60 54H72V65H60Z', '#ffe08a'),
      f(round(54, 80, 1.8), GOLD),
    ],
  },
  /** An umbrella with three drops kept off. */
  rainyDay: {
    shape: [
      f(
        'M7 54C8 28 28 14 50 14C73 14 92 28 93 54Q86 48 79 54Q71 47 64 54Q57 47 50 54Q43 47 36 54Q28 47 21 54Q14 48 7 54Z',
        '#4fb6e8',
      ),
      l('M50 50V80Q50 91 60 91Q69 91 69 82', '#c98a45', 7),
      f('M46.6 5H53.4V16H46.6Z', '#c98a45'),
    ],
    detail: [
      f('M50 14C73 14 92 28 93 54Q86 48 79 54Q78 28 50 14Z', '#2b7fb0'),
      f('M50 14Q34 30 36 54Q43 47 50 54Z', '#8ed4f3'),
      l('M17 40Q22 28 32 23', '#c8ecfb', 4),
      f(
        'M24 66Q17 76 24 80Q31 76 24 66ZM84 64Q77 74 84 78Q91 74 84 64ZM36 78Q30 87 36 91Q42 87 36 78Z',
        '#81d4fa',
      ),
    ],
  },
  /** A party hat with a halo. */
  guiltFreeFun: {
    shape: [
      f('M22 88L52 28L82 84Q52 98 22 88Z', '#e0527f'),
      l('M24 18C24 4 78 1 79 16C80 30 25 34 24 18Z', GOLD, 5),
    ],
    detail: [
      f('M52 28L82 84Q74 88 64 90Q64 60 52 28Z', '#a93266'),
      f('M34 64L43 46L63 50L70 62Z', '#ffd54f'),
      f(round(40, 78, 4.4), PAPER),
      f(round(60, 76, 4.4), PAPER),
      f(round(52, 31, 6.4), PAPER),
    ],
  },
  /** A chip in a hard hat, reporting for work. */
  firstJob: {
    shape: [
      f(round(50, 60, 33), '#7fae52'),
      f('M14 42Q14 38 19 37Q22 11 50 10Q79 11 82 37Q87 38 87 42Q50 50 14 42Z', GOLD),
    ],
    detail: [
      f('M72 36A33 33 0 0 1 50 93Q74 82 74 58Q74 46 72 36Z', '#56803a'),
      f('M19 71L28 67L31 76L23 81ZM81 71L72 67L69 76L77 81ZM45 92.6L46 83.6H54L55 92.6Z', PAPER),
      f('M43 11H58L59 38H42Z', '#ffe08a'),
      f('M66 14Q80 20 82 37Q87 38 87 42Q78 45 68 46Z', GOLD_DARK),
      f(round(40, 57, 4), INK),
      f(round(60, 57, 4), INK),
      l('M41 69Q50 77 60 68', INK, 3.6),
    ],
  },
  /** Three chips balanced on one finger. */
  steadyHands: {
    shape: [
      f('M44 58Q50 53 56 58L57 72Q74 70 76 80Q78 92 68 95H38Q28 90 28 80Q30 72 43 74Z', '#e2a878'),
      f('M18 47V55Q50 66 83 54V46Z', '#8a4fb0'),
      f('M23 34V43Q50 54 78 42V33Z', '#2f8f8a'),
      f('M17 21V30Q50 41 84 29V20Z', '#c9543f'),
      f('M17 21Q50 8 84 20Q50 34 17 21Z', '#ee8468'),
    ],
    detail: [
      f(
        'M30 34L38 36V46L30 44ZM62 36L70 34V44L62 46ZM44 51H56V60H44ZM26 24.6L34 26.4V35.4L26 33.6ZM66 26.2L74 24.4V33.4L66 35.2Z',
        PAPER,
      ),
      l('M40 82H56M42 89H57', '#b67a50', 3),
      l('M30 20Q42 15 54 15.6', '#ffc0a6', 3.4),
    ],
  },
  /** A calendar with the whole year ticked off. */
  fullYear: {
    shape: [
      f('M12 22L86 19L89 86L15 90Z', PAPER),
      f('M12 22L86 19L87 40L13 43Z', '#ee8a2f'),
      f('M27 10H36V29H27ZM62 9H71V28H62Z', '#59656e'),
    ],
    detail: [
      f('M74 19.5L86 19L89 86L77 86.8Z', '#e4d8b8'),
      f('M74 19.5L86 19L87 40L75 40.4Z', '#b9632a'),
      ...[52, 64, 76].map((y) => l(`M24 ${y}H29M37 ${y - 0.4}H42`, '#c9bfa4', 5)),
      l('M46 66L56 77L78 50', '#4f8f45', 8),
    ],
  },
};
