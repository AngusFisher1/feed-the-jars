/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CHIPS, JARS } from '../logic/config';
import { chipColor, color, contrastRatio, cssVars, jarColor } from './tokens';

function rootBlock(src: string): Record<string, string> {
  const body = /:root\s*\{([^}]*)\}/.exec(src)?.[1] ?? '';
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]!] = m[2]!.trim();
  return out;
}

const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');

describe('tokens', () => {
  it('tokens.css and tokens.ts agree', () => {
    const fromCss = rootBlock(css);
    for (const [name, value] of Object.entries(cssVars())) {
      expect(fromCss[name], name).toBe(value);
    }
  });

  it('has exactly one reduced-motion block, and it zeroes every duration', () => {
    expect(css.match(/prefers-reduced-motion/g)).toHaveLength(1);
    const block = /prefers-reduced-motion: reduce\)\s*\{\s*:root\s*\{([^}]*)\}/.exec(css)?.[1];
    expect(block).toBeTruthy();
    const timed = Object.keys(rootBlock(css)).filter((k) => /^--(dur|delay)-/.test(k));
    for (const k of timed) expect(block, k).toMatch(new RegExp(`${k}:\\s*0ms`));
  });

  it('game config points at the token colors, so themes can swap them', () => {
    const vars = cssVars();
    for (const c of CHIPS) {
      expect(c.bg).toBe(`var(--chip-${c.kind})`);
      expect(vars[`--chip-${c.kind}`]).toBe(chipColor[c.kind]);
    }
    for (const j of JARS) {
      expect(j.color).toBe(`var(--jar-${j.id})`);
      expect(vars[`--jar-${j.id}`]).toBe(jarColor[j.id]);
    }
  });

  it.each(Object.entries(jarColor))(
    'jar button text (chip ink) passes on the %s lid',
    (_id, lid) => {
      expect(contrastRatio(color.chipInk, lid)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each([
    ['cream on felt', color.cream, color.felt],
    ['muted on felt', color.muted, color.felt],
    ['muted-2 on felt-deep', color.muted2, color.feltDeep],
    ['gold-soft on felt', color.goldSoft, color.felt],
    ['ink on cream', color.ink, color.cream],
    ['ink on the danger button', color.ink, color.neg],
    ['card-muted on cream', color.cardMuted, color.cream],
    ['chip ink on rest chip', color.chipInk, chipColor.rest],
    ['chip ink on $500 chip', color.chipInk, chipColor['500']],
    ['white on $1K chip', '#ffffff', chipColor['1k']],
    ['white on $100 chip', '#ffffff', chipColor['100']],
    ['white on $25 chip', '#ffffff', chipColor['25']],
    ['negative on felt', color.neg, color.felt],
  ])('text contrast is at least 4.5:1: %s', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
