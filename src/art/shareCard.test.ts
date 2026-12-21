import { describe, expect, it } from 'vitest';
import { toTenths } from '../logic/share';
import { SITE_LABEL, shareCardModel } from './shareCard';

describe('share card model', () => {
  const split = toTenths(
    {
      housing: 432_960,
      groceries: 129_888,
      cars: 115_456,
      bills: 158_752,
      debt: 144_320,
      savings: 202_048,
      fun: 173_184,
      cats: 86_592,
    },
    1_443_200,
  );

  it('carries percentages only, never dollar amounts', () => {
    const m = shareCardModel(split);
    const text = JSON.stringify(m).replace(/#[0-9a-f]{6}/g, '');
    expect(text).not.toMatch(/\$|\d{4,}/);
    expect(m.jars.reduce((s, j) => s + j.pct, 0)).toBe(100);
  });

  it('matches the kit sample', () => {
    const m = shareCardModel(split);
    expect(m.jars.map((j) => j.pct)).toEqual([30, 9, 8, 11, 10, 14, 12, 6]);
    expect(m.grade).toBe('A-');
    expect(m.line).toBe('24% to savings plus debt. I could eat a receipt.');
  });

  it('points at the deployed site', () => {
    expect(SITE_LABEL).toBe('angusfisher1.github.io/feed-the-jars');
  });
});
