import type { GoblinMood, Shape } from '../../art/goblinShapes';
import { baseFaces, dot, fill, isRaised, line, oval, zs } from '../shapeKit';
import type { Faces } from '../shapeKit';
import { dragonChipColor, dragonColor as c } from './tokens';

const GOLD = dragonChipColor.rest;
const HORN = c.belly;

/** Stubby wings: folded at rest, thrown up for cheering and victory. */
const WINGS_REST: Shape[] = [
  fill('M30 72 L3 50 Q8 60 4 70 Q12 70 11 80 Q19 78 21 88 Z', c.ears),
  fill('M90 72 L117 50 Q112 60 116 70 Q108 70 109 80 Q101 78 99 88 Z', c.ears),
];
const WINGS_UP: Shape[] = [
  fill('M30 82 L10 18 Q9 32 1 40 Q9 44 5 56 Q13 58 11 70 Q19 72 22 88 Z', c.ears),
  fill('M90 82 L110 18 Q111 32 119 40 Q111 44 115 56 Q107 58 109 70 Q101 72 98 88 Z', c.ears),
  line('M28 76 L12 24', c.knuckle, 3),
  line('M92 76 L108 24', c.knuckle, 3),
];
const BASE: Shape[] = [
  // Horns and crest
  fill('M33 40 C23 32 20 18 25 7 C30 17 40 21 48 27 Z', HORN),
  fill('M87 40 C97 32 100 18 95 7 C90 17 80 21 72 27 Z', HORN),
  fill('M47 28 L51 12 L57 22 L60 7 L63 22 L69 12 L73 28 Z', c.ears),
  // Head: narrow brow, wide jaw
  fill(
    'M60 21 C82 21 94 35 94 54 C94 64 101 71 101 84 C101 103 83 112 60 112 C37 112 19 103 19 84 C19 71 26 64 26 54 C26 35 38 21 60 21 Z',
    c.body,
  ),
  // Snout and nostrils
  oval(60, 90, 35, 18, c.belly),
  oval(52, 77.5, 2.6, 2, c.knuckle),
  oval(68, 77.5, 2.6, 2, c.knuckle),
];
const fang = (d: string): Shape => ({
  kind: 'path',
  d,
  fill: c.eye,
  stroke: c.pupil,
  width: 1.5,
  join: 'round',
});
const FANGS: Shape[] = [fang('M49.5 92 L52.5 99.5 L56 93 Z'), fang('M70.5 92 L67.5 99.5 L64 93 Z')];
const base = baseFaces(c, { lx: 45, rx: 75, ey: 56, my: 92, r: 10, lid: c.body, gold: GOLD });
const slit = (x: number, y: number, h = 7): Shape => oval(x, y, 3, h, c.pupil);
const eyes = (r: number): Shape[] => [dot(45, 56, r, c.eye), dot(75, 56, r, c.eye)];

const FACES: Faces = {
  ...base,
  neutral: [
    ...eyes(10),
    slit(46, 57),
    slit(76, 57),
    ...FANGS,
    line('M48 91 Q60 96 72 91', c.pupil),
  ],
  hungry: [
    ...eyes(10),
    slit(46, 53, 6),
    slit(74, 53, 6),
    line('M35 44 Q42 39 50 40', c.brows),
    line('M85 44 Q78 39 70 40', c.brows),
    ...FANGS,
    line('M47 90 Q60 97 73 90', c.pupil),
    fill('M59 94 Q66 94 71 91 Q75 99 69 102 Q61 103 59 94 Z', c.tongue),
  ],
  suspicious: [...base.suspicious.slice(0, 8), ...FANGS, line('M48 92 H72', c.pupil)],
  asleep: [...base.asleep, ...zs(100, 28, c.eye)],
  facepalm: [
    ...base.facepalm,
    line('M30 102 Q2 88 28 64', c.ears, 11),
    oval(43, 56, 15, 11.5, c.ears),
    line('M36 51 V61 M43 49 V60 M50 51 V60', c.knuckle, 2.5),
  ],
  victory: [
    ...base.victory,
    dot(108, 16, 10, GOLD),
    { kind: 'circle', cx: 108, cy: 16, r: 6, fill: 'none', stroke: c.eye, width: 1.8 },
  ],
};

/** The Budget Dragon. Every shape for a mood, back to front, in the 120 x 120 space. */
export function dragonShapes(mood: GoblinMood): Shape[] {
  return [...(isRaised(mood) ? WINGS_UP : WINGS_REST), ...BASE, ...FACES[mood]];
}
