import { goblinColor as g } from '../styles/tokens';

/** The 12 expressions from the kit's standalone Goblin export (row 04 lists their triggers). */
export const GOBLIN_MOODS = [
  'neutral',
  'hungry',
  'suspicious',
  'impressed',
  'scandalized',
  'smug',
  'proud',
  'tears',
  'asleep',
  'cheering',
  'facepalm',
  'victory',
] as const;
export type GoblinMood = (typeof GOBLIN_MOODS)[number];

export const MOOD_TITLES: Record<GoblinMood, string> = {
  neutral: 'Neutral',
  hungry: 'Hungry',
  suspicious: 'Suspicious',
  impressed: 'Impressed',
  scandalized: 'Scandalized',
  smug: 'Smug',
  proud: 'Proud',
  tears: 'Happy tears',
  asleep: 'Asleep',
  cheering: 'Cheering',
  facepalm: 'Facepalm',
  victory: 'Victory',
};

export type Shape =
  | {
      kind: 'path';
      d: string;
      fill?: string;
      stroke?: string;
      width?: number;
      join?: 'round';
      dash?: string;
      opacity?: number;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill: string;
      stroke?: string;
      width?: number;
      dash?: string;
      opacity?: number;
    }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; fill: string }
  | { kind: 'text'; x: number; y: number; size: number; text: string; fill: string };

const INK = g.pupil;
const line = (d: string, color: string = INK, width = 3.5): Shape => ({
  kind: 'path',
  d,
  stroke: color,
  width,
});
const fill = (d: string, color: string): Shape => ({ kind: 'path', d, fill: color });
const dot = (cx: number, cy: number, r: number, color: string, opacity?: number): Shape => ({
  kind: 'circle',
  cx,
  cy,
  r,
  fill: color,
  opacity,
});
const eyes = (r: number, y = 58, lx = 44, rx = 76): Shape[] => [
  dot(lx, y, r, g.eye),
  dot(rx, y, r, g.eye),
];
const happyEyes: Shape[] = [line('M34 60 Q44 48 54 60'), line('M66 60 Q76 48 86 60')];
const bigGrin: Shape[] = [
  fill('M44 76 Q60 76 76 76 Q74 96 60 96 Q46 96 44 76 Z', INK),
  { kind: 'ellipse', cx: 60, cy: 90, rx: 8, ry: 4, fill: g.tongue },
];
const star = (cx: number): Shape => ({
  kind: 'path',
  d: `M${cx} 48 L${cx + 3} 55 L${cx + 10} 56 L${cx + 5} 61 L${cx + 6} 68 L${cx} 64 L${cx - 6} 68 L${cx - 5} 61 L${cx - 10} 56 L${cx - 3} 55 Z`,
  fill: '#f2c94c',
  stroke: INK,
  width: 2,
  join: 'round',
});

const BASE: Shape[] = [
  fill('M22 46 L5 20 L37 35 Z', g.ears),
  fill('M98 46 L115 20 L83 35 Z', g.ears),
  { kind: 'ellipse', cx: 60, cy: 68, rx: 44, ry: 40, fill: g.body },
  { kind: 'ellipse', cx: 60, cy: 82, rx: 27, ry: 19, fill: g.belly },
];

const ARMS_UP: Shape[] = [
  line('M22 74 Q8 56 12 40', g.ears, 9),
  line('M98 74 Q112 56 108 40', g.ears, 9),
];

const FACES: Record<GoblinMood, Shape[]> = {
  neutral: [...eyes(11), dot(45, 59, 5, INK), dot(77, 59, 5, INK), line('M50 80 Q60 86 70 80')],
  hungry: [
    ...eyes(11),
    dot(46, 62, 5, INK),
    dot(74, 62, 5, INK),
    line('M34 44 L52 49', g.brows),
    line('M86 44 L68 49', g.brows),
    line('M44 88 Q60 78 76 88'),
    fill('M50 84 L52 91 L55 83 Z', g.eye),
    fill('M65 83 L68 91 L70 84 Z', g.eye),
  ],
  suspicious: [
    ...eyes(11),
    dot(50, 61, 5, INK),
    dot(82, 61, 5, INK),
    fill('M32 47 H56 V57 H32 Z', g.body),
    fill('M64 47 H88 V57 H64 Z', g.body),
    line('M33 56 H55', g.brows, 3),
    line('M65 56 H87', g.brows, 3),
    line('M50 84 H72'),
  ],
  impressed: [
    ...eyes(13, 56),
    dot(44, 56, 4.5, INK),
    dot(76, 56, 4.5, INK),
    line('M34 38 Q44 33 54 38', g.brows, 3),
    line('M66 38 Q76 33 86 38', g.brows, 3),
    { kind: 'ellipse', cx: 60, cy: 85, rx: 6, ry: 7, fill: INK },
  ],
  scandalized: [
    ...eyes(14, 55, 43, 77),
    dot(43, 55, 3, INK),
    dot(77, 55, 3, INK),
    line('M30 34 L50 38', g.brows),
    line('M90 34 L70 38', g.brows),
    { kind: 'ellipse', cx: 60, cy: 88, rx: 11, ry: 12, fill: INK },
    { kind: 'ellipse', cx: 60, cy: 94, rx: 7, ry: 4, fill: g.tongue },
    fill('M100 40 Q106 50 100 54 Q94 50 100 40 Z', g.tears),
  ],
  smug: [
    line('M34 58 Q44 52 54 58'),
    line('M66 58 Q76 52 86 58'),
    line('M34 46 L52 44', g.brows, 3),
    line('M68 42 L86 46', g.brows, 3),
    line('M48 84 Q62 88 74 78'),
  ],
  proud: [
    ...happyEyes,
    dot(32, 72, 6, g.blush, 0.7),
    dot(88, 72, 6, g.blush, 0.7),
    line('M44 78 Q60 94 76 78'),
  ],
  tears: [
    ...happyEyes,
    line('M38 62 Q34 76 38 90', g.tears, 5),
    line('M82 62 Q86 76 82 90', g.tears, 5),
    line('M46 80 Q50 86 54 82 Q58 88 62 82 Q66 88 70 82 Q72 86 74 80'),
  ],
  asleep: [
    line('M35 60 Q44 64 53 60'),
    line('M67 60 Q76 64 85 60'),
    { kind: 'ellipse', cx: 60, cy: 84, rx: 4, ry: 3.5, fill: INK },
    { kind: 'text', x: 92, y: 30, size: 16, text: 'Z', fill: '#f6f1e3' },
    { kind: 'text', x: 104, y: 16, size: 11, text: 'z', fill: '#f6f1e3' },
  ],
  cheering: [...happyEyes, ...bigGrin],
  facepalm: [
    line('M66 58 H86'),
    line('M44 88 Q60 80 76 88'),
    line('M14 92 Q20 70 38 58', g.ears, 9),
    { kind: 'ellipse', cx: 44, cy: 56, rx: 15, ry: 11, fill: g.ears },
    line('M36 50 V60 M43 48 V60 M50 49 V60', g.knuckle, 2),
  ],
  victory: [
    star(44),
    star(76),
    ...bigGrin,
    dot(12, 34, 10, '#f2c94c'),
    {
      kind: 'circle',
      cx: 12,
      cy: 34,
      r: 6,
      fill: 'none',
      stroke: g.eye,
      width: 1.5,
      dash: '2 2',
    },
  ],
};

/** Every shape for a mood, back to front, in the export's 120 x 120 coordinate space. */
export function goblinShapes(mood: GoblinMood): Shape[] {
  const armsUp = mood === 'cheering' || mood === 'victory';
  return [...(armsUp ? ARMS_UP : []), ...BASE, ...FACES[mood]];
}

export function goblinLabel(mood: GoblinMood): string {
  return `Budget Goblin, ${MOOD_TITLES[mood].toLowerCase()}`;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** Standalone SVG markup, for canvas rendering (share card) where React isn't available. */
export function shapesSvg(shapes: Shape[], size: number): string {
  const parts = shapes.map((s) => {
    switch (s.kind) {
      case 'path':
        return `<path d="${s.d}" fill="${s.fill ?? 'none'}"${
          s.stroke
            ? ` stroke="${s.stroke}" stroke-width="${s.width}" stroke-linecap="round"${s.join ? ` stroke-linejoin="${s.join}"` : ''}`
            : ''
        }${s.opacity !== undefined ? ` opacity="${s.opacity}"` : ''}/>`;
      case 'circle':
        return `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${s.fill}"${
          s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.width}"` : ''
        }${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}${s.opacity !== undefined ? ` opacity="${s.opacity}"` : ''}/>`;
      case 'ellipse':
        return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="${s.fill}"/>`;
      case 'text':
        return `<text x="${s.x}" y="${s.y}" font-family="Inter, sans-serif" font-weight="700" font-size="${s.size}" fill="${s.fill}">${esc(s.text)}</text>`;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">${parts.join('')}</svg>`;
}

export const goblinSvg = (mood: GoblinMood, size: number): string =>
  shapesSvg(goblinShapes(mood), size);
