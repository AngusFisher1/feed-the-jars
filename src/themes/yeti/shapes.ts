import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { baseFaces, dot, fill, isRaised, line, oval, zs } from '../shapeKit';
import type { Faces } from '../shapeKit';
import { yetiChipColor, yetiColor as c } from './tokens';

const GOLD = yetiChipColor.rest;
const HORN = '#d8b98a';
/** Shaggy silhouette: 17 tufts swept downward. */
const FUR =
  'M52 24 Q55.6 18.2 60.0 15.0 Q64.4 18.2 67.7 23.7 Q75.9 20.6 84.0 20.9 Q83.9 24.3 82.1 29.3 Q91.2 29.3 98.6 32.3 Q97.3 35.5 93.5 39.7 Q102.3 42.7 108.0 48.2 Q105.7 50.7 100.4 53.5 Q107.6 59.1 111.0 66.4 Q107.9 67.8 101.8 68.9 Q106.6 76.4 107.0 84.3 Q103.6 84.6 97.6 83.7 Q99.2 92.1 96.7 99.7 Q93.5 98.7 88.3 96.0 Q86.6 104.1 81.5 110.4 Q78.8 108.3 75.2 104.2 Q70.3 110.9 63.3 114.9 Q61.6 112.0 60.0 107.0 Q58.4 112.0 56.7 114.9 Q49.7 110.9 44.8 104.2 Q41.2 108.3 38.5 110.4 Q33.4 104.1 31.7 96.0 Q26.5 98.7 23.3 99.7 Q20.8 92.1 22.4 83.7 Q16.4 84.6 13.0 84.3 Q13.4 76.4 18.2 68.9 Q12.1 67.8 9.0 66.4 Q12.4 59.1 19.6 53.5 Q14.3 50.7 12.0 48.2 Q17.7 42.7 26.5 39.7 Q22.7 35.5 21.4 32.3 Q28.8 29.3 37.9 29.3 Q36.1 24.3 36.0 20.9 Q44.1 20.6 52.3 23.7 Z';

const ARMS_UP: Shape[] = [
  line('M24 88 Q2 74 9 44', c.knuckle, 14),
  line('M96 88 Q118 74 111 44', c.knuckle, 14),
  dot(10, 35, 9, c.ears),
  dot(110, 35, 9, c.ears),
];
const BASE: Shape[] = [
  // Tiny horns
  fill('M34 30 C26 25 25 15 29 8 C32 15 40 17 46 21 Z', HORN),
  fill('M86 30 C94 25 95 15 91 8 C88 15 80 17 74 21 Z', HORN),
  fill(FUR, c.body),
  // Face with a fur widow's peak
  fill(
    'M60 47 C66 38 90 38 91 60 C92 80 78 90 60 90 C42 90 28 80 29 60 C30 38 54 38 60 47 Z',
    c.belly,
  ),
  // Fur flecks
  line('M22 62 L20 68 M98 62 L100 68 M54 28 L52 33 M66 28 L68 33', c.knuckle, 2.5),
  // Scarf
  fill('M23 92 Q60 108 97 92 Q101 100 97 105 Q60 121 23 105 Q19 100 23 92 Z', c.ears),
  fill('M76 104 L92 101 L94 119 L79 120 Z', c.ears),
  line('M36 98.5 L35 108 M50 102 L50 111.5 M64 102 L65 111.5 M81 114 H92', c.eye, 2.5),
];
const NOSE: Shape = oval(60, 70, 5, 3.6, c.brows);
const base = baseFaces(c, { lx: 46, rx: 74, ey: 61, my: 80, r: 8.5, lid: c.belly, gold: GOLD });
const nosed = (s: Shape[]): Shape[] => [NOSE, ...s];

const FACES: Faces = {
  neutral: nosed(base.neutral),
  hungry: nosed(base.hungry),
  suspicious: nosed(base.suspicious),
  impressed: nosed(base.impressed),
  scandalized: base.scandalized,
  smug: nosed(base.smug),
  proud: nosed(base.proud),
  tears: nosed(base.tears),
  asleep: nosed([...base.asleep, ...zs(98, 26, c.eye)]),
  cheering: nosed(base.cheering),
  facepalm: [
    ...nosed(base.facepalm),
    line('M28 90 Q2 84 30 66', c.knuckle, 14),
    oval(44, 61, 15, 11.5, c.ears),
    line('M37 56 V66 M44 54 V65 M51 56 V65', c.eye, 2.5),
  ],
  victory: [
    ...nosed(base.victory),
    dot(110, 24, 10, GOLD),
    { kind: 'circle', cx: 110, cy: 24, r: 6, fill: 'none', stroke: c.eye, width: 1.8 },
  ],
};

/** The Budget Yeti. Every shape for a mood, back to front, in the 120 x 120 space. */
export function yetiShapes(mood: GoblinMood): Shape[] {
  return [...(isRaised(mood) ? ARMS_UP : []), ...BASE, ...FACES[mood]];
}
