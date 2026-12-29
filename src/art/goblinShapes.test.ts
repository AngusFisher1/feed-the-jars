import { describe, expect, it } from 'vitest';
import { GOBLIN_MOODS, goblinLabel, goblinShapes, goblinSvg } from './goblinShapes';

describe('goblin art', () => {
  it('has the 12 moods from the export', () => {
    expect(GOBLIN_MOODS).toHaveLength(12);
  });

  it.each(GOBLIN_MOODS)('%s has a face, a label and valid SVG', (mood) => {
    const shapes = goblinShapes(mood);
    expect(shapes.length).toBeGreaterThan(4);
    expect(goblinLabel(mood)).toMatch(/^Gob Ross the goblin, /);
    const svg = goblinSvg(mood, 100);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).not.toContain('undefined');
  });

  it('lifts its arms for cheering and victory', () => {
    const garter = 'M20.6 90C24 90 28 92 30 94.6'; // on the left arm when it hangs down
    const armsDown = (m: (typeof GOBLIN_MOODS)[number]) =>
      goblinShapes(m).some((s) => s.kind === 'path' && s.d === garter);
    expect(armsDown('neutral')).toBe(true);
    expect(armsDown('cheering')).toBe(false);
    expect(armsDown('victory')).toBe(false);
  });
});
