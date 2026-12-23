import { gradeSplit, jarPercents } from '../logic/results';
import type { SharedSplit } from '../logic/share';
import { font } from '../styles/tokens';
import { THEMES } from '../themes';
import type { Theme } from '../themes';
import { shade } from '../themes/shapeKit';
import { shapesSvg } from './goblinShapes';

/** Where the card tells people to make their own (replaces the kit's [YOUR URL]). */
export const SITE_LABEL = 'angusfisher1.github.io/feed-the-jars';

export const CARD_W = 1200;
export const CARD_H = 630;

export interface ShareCardModel {
  title: string;
  jars: { name: string; color: string; pct: number }[];
  grade: string;
  line: string;
}

/** Everything the card shows. Percentages only: there is no field a dollar amount could ride in. */
export function shareCardModel(split: SharedSplit, theme: Theme = THEMES.goblin): ShareCardModel {
  const g = gradeSplit(split);
  const tier = g.letter.startsWith('A');
  return {
    title: 'Our split this payday',
    jars: jarPercents(split).map(({ id, name, pct }) => ({ name, color: theme.jar[id], pct })),
    grade: g.letter,
    line: tier
      ? `${g.saveDebtPct}% to savings plus debt. I could eat a receipt.`
      : `Every dollar has a job. ${g.saveDebtPct}% to savings plus debt.`,
  };
}

const DISPLAY = (weight: number, size: number) => `${weight} ${size}px ${font.display}`;
const BODY = (weight: number, size: number) => `${weight} ${size}px ${font.body}`;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[],
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** The edge blocks of a clay chip, as on the chips in the game. */
function edgeBlocks(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = '#fbf6e8';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - 0.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a, a + 0.42);
    ctx.arc(cx, cy, r * 0.78, a + 0.42, a, true);
    ctx.fill();
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Wait for the self-hosted fonts so the canvas doesn't fall back to system type. */
export async function loadCardFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  await Promise.all([
    document.fonts.load(DISPLAY(800, 56)),
    document.fonts.load(BODY(600, 18)),
    document.fonts.load(BODY(400, 15)),
  ]);
}

/** Draw the 1200 x 630 card (kit row 08) into a 2D context. */
export async function drawShareCard(
  ctx: CanvasRenderingContext2D,
  m: ShareCardModel,
  theme: Theme = THEMES.goblin,
) {
  const { surface: color, chip: chipColor } = theme;
  await loadCardFonts();
  const character = await loadImage(
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(shapesSvg(theme.shapes('proud'), 150))}`,
  );

  ctx.save();
  ctx.fillStyle = color.felt;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.textBaseline = 'alphabetic';

  // Left column: 56px in, 660 wide.
  const L = 56;
  const W = 660;

  // Brand row
  ctx.fillStyle = chipColor.rest;
  ctx.beginPath();
  ctx.arc(L + 13, 52 + 13, 13, 0, Math.PI * 2);
  ctx.fill();
  edgeBlocks(ctx, L + 13, 65, 13);
  ctx.fillStyle = color.cream;
  ctx.font = DISPLAY(800, 18);
  ctx.letterSpacing = '0.72px';
  ctx.fillText('FEED THE JARS', L + 36, 72);
  ctx.letterSpacing = '0px';

  // Title
  ctx.font = DISPLAY(800, 56);
  ctx.letterSpacing = '-1.12px';
  ctx.fillText(m.title, L, 146);
  ctx.letterSpacing = '0px';

  // Split bar: 30px, fully rounded, segments in proportion.
  const barY = 178;
  const total = m.jars.reduce((s, j) => s + j.pct, 0) || 1;
  ctx.save();
  roundRect(ctx, L, barY, W, 30, 15);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(L, barY, W, 30);
  let x = L;
  for (const j of m.jars) {
    const w = (j.pct / total) * W;
    ctx.fillStyle = j.color;
    ctx.fillRect(x, barY, w + 0.5, 30);
    x += w;
  }
  ctx.restore();

  // Two-column list
  const colW = (W - 32) / 2;
  m.jars.forEach((j, i) => {
    const cx = L + (i % 2) * (colW + 32);
    const top = 230 + Math.floor(i / 2) * 47;
    ctx.fillStyle = j.color;
    roundRect(ctx, cx, top + 4, 16, 16, 4);
    ctx.fill();
    ctx.fillStyle = color.cream;
    ctx.font = BODY(600, 18);
    ctx.fillText(j.name, cx + 28, top + 19);
    ctx.font = DISPLAY(800, 24);
    ctx.textAlign = 'right';
    ctx.fillText(`${j.pct}%`, cx + colW, top + 21);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 0.16;
    ctx.fillRect(cx, top + 34, colW, 1);
    ctx.globalAlpha = 1;
  });

  ctx.fillStyle = color.muted;
  ctx.font = BODY(400, 15);
  ctx.fillText(`Percentages only. Make your own at ${SITE_LABEL}`, L, CARD_H - 52);

  // Right column, centered at x = 954.
  const RX = 954;
  ctx.font = BODY(600, 18);
  const lines = wrap(ctx, m.line, 344);
  const bubbleH = 28 + lines.length * 24;
  const stackH = 128 + 16 + 150 + 16 + bubbleH;
  let y = (CARD_H - stackH) / 2;

  // Grade chip, tilted -8deg
  ctx.save();
  ctx.translate(RX, y + 64);
  ctx.rotate((-8 * Math.PI) / 180);
  ctx.fillStyle = shade(chipColor.rest);
  ctx.beginPath();
  ctx.arc(0, 9, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = chipColor.rest;
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.fill();
  edgeBlocks(ctx, 0, 0, 64);
  ctx.fillStyle = color.chipInk;
  ctx.font = DISPLAY(800, 52);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(m.grade, 0, 3);
  ctx.restore();
  y += 128 + 16;

  // Their shadow on the table
  ctx.fillStyle = color.feltDeep;
  ctx.beginPath();
  ctx.ellipse(RX, y + 147, 62, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.drawImage(character, RX - 75, y, 150, 150);
  y += 150 + 16;

  // Bubble: as wide as its longest line, tail at bottom-left.
  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const bw = Math.min(380, textW + 36);
  ctx.fillStyle = color.cream;
  roundRect(ctx, RX - bw / 2, y, bw, bubbleH, [18, 18, 18, 4]);
  ctx.fill();
  ctx.fillStyle = color.ink;
  ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, RX, y + 14 + 18 + i * 24));
  ctx.textAlign = 'left';

  ctx.restore();
}

/** Render the card to a PNG blob, entirely on this device. */
export async function shareCardPng(m: ShareCardModel, theme?: Theme): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  await drawShareCard(ctx, m, theme);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'),
  );
}
