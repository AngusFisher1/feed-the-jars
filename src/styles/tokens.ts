/**
 * Typed mirror of tokens.css. Use these where CSS variables can't reach
 * (canvas drawing, the share card, SVG strings). tokens.test.ts keeps both files in sync.
 */
export const color = {
  felt: '#0e3b2c',
  feltDeep: '#0a2f23',
  panel: 'rgba(0, 0, 0, 0.24)',
  cream: '#f6f1e3',
  muted: '#c3d4c9',
  ink: '#1f2a24',
  chipInk: '#1d1d1d',
  goldSoft: '#ffe08a',
  muted2: '#a9bdb0',
  cardMuted: '#4a5a50',
  locked: '#1c3a2f',
  shelf: '#08261c',
  neg: '#ff8a80',
} as const;

export const chipColor = {
  '1k': '#6b4de6',
  '500': '#f39a3a',
  '100': '#2f6fd6',
  '25': '#c2306e',
  rest: '#f2c94c',
} as const;

export const jarColor = {
  housing: '#ff8a65',
  groceries: '#aed581',
  cars: '#4fc3f7',
  bills: '#ce93d8',
  debt: '#ef5350',
  savings: '#ffd54f',
  fun: '#f48fb1',
  cats: '#bcaaa4',
} as const;

export const goblinColor = {
  body: '#8bc34a',
  belly: '#b9de68',
  ears: '#7cb342',
  brows: '#33691e',
  tears: '#81d4fa',
  blush: '#f48fb1',
  /** Not in the style sheet palette, but used by every face in the export. */
  eye: '#fffdf5',
  pupil: '#1b1b1b',
  tongue: '#e57373',
  knuckle: '#689f38',
} as const;

/** The goblin's shading and clothes. Other characters don't need these. */
export const goblinTones = {
  shade: '#5b9a4b',
  deep: '#3f7a45',
  innerEar: '#d98f73',
  garter: '#8a3b3f',
  garterShade: '#672c3c',
} as const;

export const font = {
  display: "'Bricolage Grotesque Variable', 'Bricolage Grotesque', system-ui, sans-serif",
  body: "'Inter Variable', Inter, system-ui, sans-serif",
} as const;

export const type = {
  display: { size: 46, weight: 800 },
  h1: { size: 36, weight: 800 },
  h2: { size: 24, weight: 800 },
  number: { size: 40, weight: 800 },
  body: { size: 15, weight: 400 },
  label: { size: 12, weight: 600, letterSpacing: '0.08em' },
  caption: { size: 12, weight: 400 },
} as const;

export const radius = {
  tag: '4px',
  button: '10px',
  card: '16px',
  panel: '22px',
  jar: '12px 12px 26px 26px',
  bubble: '16px 16px 16px 4px',
  pill: '999px',
  chip: '50%',
} as const;

export const shadow = {
  chip: '0 6px 0 rgba(0, 0, 0, 0.35)',
  hover: '0 12px 0 rgba(0, 0, 0, 0.3)',
  grabbed: '0 22px 24px rgba(0, 0, 0, 0.45)',
  glow: '0 0 0 6px rgba(242, 201, 76, 0.35)',
} as const;

/** Durations in ms. Under prefers-reduced-motion all of them are 0. */
export const duration = {
  hover: 120,
  grab: 90,
  drop: 220,
  land: 180,
  glow: 150,
  goblin: 260,
  idle: 23000,
  breath: 3600,
  meter: 400,
  badge: 600,
  confetti: 1400,
  pulse: 2400,
  wiggle: 400,
  beat: 300,
  card: 900,
} as const;

export const motion = {
  pulseCount: 3,
  confettiMax: 60,
  landOvershoot: 0.08,
} as const;

/** The colors a theme replaces. Everything else in this file is the same for every theme. */
export interface Palette {
  surface: Record<keyof typeof color, string>;
  chip: Record<keyof typeof chipColor, string>;
  jar: Record<keyof typeof jarColor, string>;
}

export function paletteVars(p: Palette): Record<string, string> {
  const kebab = (s: string) => s.replace(/[A-Z0-9]+/g, (m) => `-${m.toLowerCase()}`);
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(p.surface)) out[`--${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(p.chip)) out[`--chip-${k}`] = v;
  for (const [k, v] of Object.entries(p.jar)) out[`--jar-${k}`] = v;
  return out;
}

/** The CSS custom properties tokens.css must define, derived from the objects above. */
export function cssVars(): Record<string, string> {
  const out = paletteVars({ surface: color, chip: chipColor, jar: jarColor });
  for (const k of ['body', 'belly', 'ears', 'brows', 'tears', 'blush'] as const) {
    out[`--goblin-${k}`] = goblinColor[k];
  }
  out['--font-display'] = font.display;
  out['--font-body'] = font.body;
  for (const [k, v] of Object.entries(type)) out[`--fs-${k}`] = `${v.size}px`;
  for (const [k, v] of Object.entries(radius)) out[`--r-${k}`] = v;
  for (const [k, v] of Object.entries(shadow)) out[`--shadow-${k}`] = v;
  const durNames: Record<string, string> = { beat: '--delay-beat', card: '--delay-card' };
  for (const [k, v] of Object.entries(duration)) out[durNames[k] ?? `--dur-${k}`] = `${v}ms`;
  out['--pulse-count'] = String(motion.pulseCount);
  return out;
}

/** WCAG relative luminance contrast ratio between two opaque #rrggbb colors. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
