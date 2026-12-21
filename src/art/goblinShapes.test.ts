import { describe, expect, it } from 'vitest';
import { GOBLIN_MOODS, goblinLabel, goblinShapes, goblinSvg } from './goblinShapes';

describe('goblin art', () => {
  it('has the 12 moods from the export', () => {
    expect(GOBLIN_MOODS).toHaveLength(12);
  });

  it.each(GOBLIN_MOODS)('%s has a face, a label and valid SVG', (mood) => {
    const shapes = goblinShapes(mood);
    expect(shapes.length).toBeGreaterThan(4);
    expect(goblinLabel(mood)).toMatch(/^Budget Goblin, /);
    const svg = goblinSvg(mood, 100);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).not.toContain('undefined');
  });

  it('raises its arms only for cheering and victory', () => {
    const armCount = (m: (typeof GOBLIN_MOODS)[number]) =>
      goblinShapes(m).filter((s) => s.kind === 'path' && s.d === 'M22 74 Q8 56 12 40').length;
    expect(GOBLIN_MOODS.filter((m) => armCount(m) > 0)).toEqual(['cheering', 'victory']);
  });
});
