import { DRAWINGS } from './goblinDrawing';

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

/** A piece that moves on its own: blinking eyes, pupils that follow a chip, twitching ears. */
export type ShapePart = 'eyes' | 'pupils' | 'ears';

export type Shape = { part?: ShapePart } & (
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
  | { kind: 'text'; x: number; y: number; size: number; text: string; fill: string }
);

/** Every shape for a mood, back to front, in a 120 x 120 space. */
export const goblinShapes = (mood: GoblinMood): Shape[] => DRAWINGS[mood];

export function goblinLabel(mood: GoblinMood): string {
  return `Gob Ross the goblin, ${MOOD_TITLES[mood].toLowerCase()}`;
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
