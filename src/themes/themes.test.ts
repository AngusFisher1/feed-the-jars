import { describe, expect, it } from 'vitest';
import { GOBLIN_MOODS, shapesSvg } from '../art/goblinShapes';
import { shareCardModel } from '../art/shareCard';
import { CHIPS } from '../logic/config';
import { defaultSaved, parseSaved } from '../logic/storage';
import { TRIGGERS, react } from '../logic/reactions';
import type { Trigger } from '../logic/reactions';
import { contrastRatio, paletteVars } from '../styles/tokens';
import { summary } from '../test/fixtures';
import { THEME_IDS } from './ids';
import { THEMES, themeVars } from './index';

describe.each(THEME_IDS)('%s theme', (id) => {
  const t = THEMES[id];

  it('draws every mood as valid shapes, each one different', () => {
    const faces = GOBLIN_MOODS.map((m) => shapesSvg(t.shapes(m), 100));
    expect(new Set(faces).size).toBe(GOBLIN_MOODS.length);
    for (const svg of faces) expect(svg).not.toMatch(/undefined|NaN/);
  });

  it('has 2 to 4 short lines for every trigger', () => {
    const ctx = { left: '$14,432.00', over: '$14,432.00', jar: 'Debt smash', noun: 'car and gas' };
    for (const trigger of Object.keys(TRIGGERS) as Trigger[]) {
      const lines = t.lines[trigger].map((l) => l(ctx));
      expect(lines.length, trigger).toBeGreaterThanOrEqual(2);
      expect(lines.length, trigger).toBeLessThanOrEqual(4);
      for (const l of lines) expect(l.length, l).toBeLessThan(100);
    }
  });

  it('keeps text readable (4.5:1)', () => {
    const { surface: s, chip, jar } = t;
    const pairs: [string, string, string][] = [
      ['cream on felt', s.cream, s.felt],
      ['cream on felt-deep', s.cream, s.feltDeep],
      ['muted on felt', s.muted, s.felt],
      ['muted-2 on felt', s.muted2, s.felt],
      ['gold-soft on felt', s.goldSoft, s.felt],
      ['negative on felt', s.neg, s.felt],
      ['ink on cream', s.ink, s.cream],
      ['card-muted on cream', s.cardMuted, s.cream],
      ['ink on gold', s.ink, chip.rest],
      ...CHIPS.map((c): [string, string, string] => [`${c.kind} chip`, c.fg, chip[c.kind]]),
      ...Object.entries(jar).map(([j, lid]): [string, string, string] => [j, s.chipInk, lid]),
    ];
    for (const [name, fg, bg] of pairs) {
      expect(contrastRatio(fg, bg), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('survives a save and colors the share card', () => {
    const saved = JSON.stringify({ ...defaultSaved(), theme: id });
    expect(parseSaved(saved).theme).toBe(id);
    const split = { housing: 1000, groceries: 0, cars: 0, bills: 0, debt: 0, savings: 0, fun: 0 };
    const model = shareCardModel({ ...split, cats: 0 }, t);
    expect(model.jars[0]!.color).toBe(t.jar.housing);
  });
});

describe('themes', () => {
  it('default to the goblin for new, old and unknown saves', () => {
    expect(defaultSaved().theme).toBe('goblin');
    const old: Record<string, unknown> = { ...defaultSaved(), setupDone: true };
    delete old.theme;
    expect(parseSaved(JSON.stringify(old))).toMatchObject({ theme: 'goblin', setupDone: true });
    expect(parseSaved(JSON.stringify({ ...old, theme: 'toString' })).theme).toBe('goblin');
  });

  it('replace every color variable, except the goblin, which leaves tokens.css alone', () => {
    expect(themeVars(THEMES.goblin)).toEqual({});
    const names = Object.keys(paletteVars(THEMES.goblin));
    for (const id of THEME_IDS.slice(1)) {
      expect(Object.keys(themeVars(THEMES[id]))).toEqual(expect.arrayContaining(names));
    }
  });

  it('give a fresh line in the new voice when the character changes', () => {
    const input = {
      summary: summary(100_000, {}),
      idleMs: 0,
      nudging: false,
      lastDrop: null,
      advice: null,
      fromMirroring: false,
      finishedWithRest: false,
    };
    const goblin = react(input, null, () => 0);
    const bee = react(input, goblin, () => 0, THEMES.bee);
    expect(bee).toMatchObject({ trigger: goblin.trigger, mood: goblin.mood, voice: 'bee' });
    expect(bee.line).not.toBe(goblin.line);
    expect(react(input, bee, () => 0, THEMES.bee)).toBe(bee);
  });
});
