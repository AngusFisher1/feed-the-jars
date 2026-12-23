import { describe, expect, it } from 'vitest';
import { DEMO_JARS, DEMO_TOTAL, demoChips, demoLeft, demoStart, demoStep } from './demoGame';

describe('marketing page demo', () => {
  it('opens on a game in progress, with every demo jar on the page', () => {
    expect(DEMO_JARS).toHaveLength(4);
    expect(demoLeft(demoStart())).toBe(DEMO_TOTAL - 60_000);
    expect(demoStart().reaction?.line).toContain('$1,400.00');
  });

  it('follows the real rules through to a finished pile', () => {
    let s = demoStep(demoStart(), { type: 'place', jar: 'savings', kind: '1k' });
    expect(demoStep(s, { type: 'place', jar: 'cats', kind: '500' })).toBe(s);
    s = demoStep(s, { type: 'place', jar: 'cats', kind: 'rest' });
    expect(demoLeft(s)).toBe(0);
    expect(s.reaction?.trigger).toBe('victory');
    s = demoStep(s, { type: 'undo', jar: 'cats' });
    expect(demoChips(s, 'cats')).toHaveLength(0);
    expect(demoLeft(s)).toBe(40_000);
    expect(demoLeft(demoStep(s, { type: 'reset' }))).toBe(DEMO_TOTAL - 60_000);
  });
});
