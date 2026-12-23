import { describe, expect, it } from 'vitest';
import { JARS } from './config';
import {
  crossedTarget,
  jarStage,
  jarTarget,
  meterState,
  shouldNudge,
  spillChips,
} from './progress';

describe('jar stages', () => {
  it('soft targets add up to 100%', () => {
    expect(JARS.reduce((s, j) => s + j.target, 0)).toBe(100);
    expect(jarTarget('housing', 1_000_000)).toBe(300_000);
  });

  it.each([
    [0, 'empty'],
    [100, 'started'],
    [250, 'q1'],
    [500, 'q2'],
    [750, 'q3'],
    [1000, 'full'],
    [1250, 'full'],
    [1251, 'overflow'],
  ] as const)('%i of 1000 is %s', (amount, stage) => {
    expect(jarStage(amount, 1000)).toBe(stage);
  });

  it('a jar with no target is full as soon as it has anything', () => {
    expect(jarStage(1, 0)).toBe('full');
  });

  it('spills only real chips, and keeps the newest and at least half in the jar', () => {
    expect(spillChips('full', [1, 2, 3, 4])).toEqual({ inside: [1, 2, 3, 4], spilled: [] });
    expect(spillChips('overflow', [1])).toEqual({ inside: [1], spilled: [] });
    expect(spillChips('overflow', [1, 2])).toEqual({ inside: [2], spilled: [1] });
    expect(spillChips('overflow', [1, 2, 3, 4])).toEqual({ inside: [1, 4], spilled: [2, 3] });
    const many = Array.from({ length: 40 }, (_, i) => i);
    const { inside, spilled } = spillChips('overflow', many);
    expect(spilled).toHaveLength(5);
    expect([...inside, ...spilled].sort((a, b) => a - b)).toEqual(many);
  });

  it('detects crossing the target only once', () => {
    expect(crossedTarget(900, 1000, 1000)).toBe(true);
    expect(crossedTarget(1000, 1100, 1000)).toBe(false);
    expect(crossedTarget(0, 500, 1000)).toBe(false);
  });
});

describe('meter', () => {
  it('starts at the 10% head start', () => {
    expect(meterState(0, 100_000)).toEqual({ stage: 'headStart', fillPct: 10, tag: null });
  });

  it('intensifies at 70, 90, the last chip, and done', () => {
    expect(meterState(40_000, 100_000).stage).toBe('steady'); // fill 46
    expect(meterState(70_000, 100_000).stage).toBe('warm'); // fill 73
    expect(meterState(90_000, 100_000)).toMatchObject({ stage: 'close', tag: 'Almost there' });
    expect(meterState(98_000, 100_000)).toMatchObject({ stage: 'last', tag: 'Grab Rest' });
    expect(meterState(100_000, 100_000)).toEqual({ stage: 'done', fillPct: 100, tag: 'Done' });
  });

  it('shows over budget without a scolding tag', () => {
    expect(meterState(110_000, 100_000)).toMatchObject({ stage: 'over', fillPct: 100 });
  });
});

describe('nudge timing', () => {
  const base = { now: 30_000, lastInput: 0, lastNudge: null, remaining: 5_000, dragging: false };

  it('fires after 20s idle with loose dollars', () => {
    expect(shouldNudge(base)).toBe(true);
    expect(shouldNudge({ ...base, now: 19_999 })).toBe(false);
  });

  it('never fires mid-drag or with nothing loose', () => {
    expect(shouldNudge({ ...base, dragging: true })).toBe(false);
    expect(shouldNudge({ ...base, remaining: 0 })).toBe(false);
    expect(shouldNudge({ ...base, remaining: -100 })).toBe(false);
  });

  it('fires at most once a minute and once per idle stretch', () => {
    expect(shouldNudge({ ...base, now: 70_000, lastNudge: 20_000 })).toBe(false);
    // Over a minute later but still the same idle stretch.
    expect(shouldNudge({ ...base, now: 90_000, lastNudge: 20_000 })).toBe(false);
    // New input after the nudge, idle again, and the minute has passed.
    expect(shouldNudge({ ...base, now: 110_000, lastInput: 85_000, lastNudge: 20_000 })).toBe(true);
    expect(shouldNudge({ ...base, now: 75_000, lastInput: 50_000, lastNudge: 20_000 })).toBe(false);
  });
});
