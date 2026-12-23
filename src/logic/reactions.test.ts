import { describe, expect, it } from 'vitest';
import { summary } from '../test/fixtures';
import { TRIGGERS, chooseTrigger, react, standingAdvice } from './reactions';
import type { DropEvent, ReactionInput } from './reactions';

const TOTAL = 100_000;

function input(over: Partial<ReactionInput> = {}): ReactionInput {
  return {
    summary: summary(TOTAL, { housing: 30_000 }),
    idleMs: 0,
    nudging: false,
    lastDrop: null,
    advice: null,
    fromMirroring: false,
    finishedWithRest: false,
    ...over,
  };
}

const drop = (over: Partial<DropEvent> = {}): DropEvent => ({
  id: 1,
  jar: 'groceries',
  kind: '100',
  crossedTarget: false,
  first: false,
  ...over,
});

describe('chooseTrigger', () => {
  it('falls asleep after 45s idle, whatever else is going on', () => {
    expect(chooseTrigger(input({ idleMs: 44_999 }))).not.toBe('asleep');
    expect(chooseTrigger(input({ idleMs: 45_000 }))).toBe('asleep');
    expect(chooseTrigger(input({ idleMs: 60_000, nudging: true }))).toBe('asleep');
  });

  it('whispers the nudge while idle with loose dollars', () => {
    expect(chooseTrigger(input({ idleMs: 21_000, nudging: true }))).toBe('nudge');
    const done = summary(TOTAL, { housing: TOTAL });
    expect(chooseTrigger(input({ summary: done, idleMs: 21_000, nudging: true }))).toBe('tears');
  });

  it('finishing with the Rest chip is victory, otherwise happy tears', () => {
    const done = summary(TOTAL, { housing: TOTAL });
    expect(chooseTrigger(input({ summary: done, finishedWithRest: true }))).toBe('victory');
    expect(chooseTrigger(input({ summary: done }))).toBe('tears');
  });

  it('hungry when nothing is assigned', () => {
    expect(chooseTrigger(input({ summary: summary(TOTAL, {}) }))).toBe('hungry');
  });

  it('first drop gets the welcome line', () => {
    const s = summary(TOTAL, { groceries: 10_000 });
    expect(chooseTrigger(input({ summary: s, lastDrop: drop({ first: true }) }))).toBe('firstJob');
  });

  it('a jar reaching its target cheers; debt smash makes it proud', () => {
    expect(chooseTrigger(input({ lastDrop: drop({ crossedTarget: true }) }))).toBe('cheering');
    expect(chooseTrigger(input({ lastDrop: drop({ jar: 'debt', crossedTarget: true }) }))).toBe(
      'proud',
    );
  });

  it('smug when you take its advice', () => {
    const s = summary(TOTAL, { debt: 10_000, savings: 2_500 });
    expect(
      chooseTrigger(input({ summary: s, advice: 'savings', lastDrop: drop({ jar: 'savings' }) })),
    ).toBe('smug');
    expect(TRIGGERS.debtNoSavings.advice).toBe('savings');
  });

  it.each([
    ['scandalized', { cats: 5_000, groceries: 2_500 }],
    ['facepalm', { fun: 31_000 }],
    ['impressed', { savings: 20_000 }],
    ['lastChip', { housing: 98_000 }],
    ['debtNoSavings', { debt: 10_000 }],
    ['housingHeavy', { housing: 36_000 }],
    ['neutral', { housing: 30_000 }],
    ['overBudget', { housing: 120_000 }],
  ] as const)('%s', (trigger, jars) => {
    expect(chooseTrigger(input({ summary: summary(TOTAL, jars) }))).toBe(trigger);
  });
});

describe('react', () => {
  it('every trigger has 2 to 4 lines', () => {
    for (const def of Object.values(TRIGGERS)) {
      expect(def.lines.length).toBeGreaterThanOrEqual(2);
      expect(def.lines.length).toBeLessThanOrEqual(4);
    }
  });

  it('maps state to mood, bubble style and line', () => {
    const r = react(input({ idleMs: 50_000 }), null, () => 0);
    expect(r).toMatchObject({ trigger: 'asleep', mood: 'asleep', bubble: 'thought' });
    expect(r.line.length).toBeGreaterThan(0);
  });

  it('keeps its line while nothing changes', () => {
    const first = react(input(), null, () => 0.9);
    expect(react(input(), first, () => 0)).toBe(first);
  });

  it('keeps its sentence but updates the amount when the numbers change', () => {
    const first = react(input(), null, () => 0);
    expect(first.line).toContain('$700.00');
    const other = summary(TOTAL, { housing: 20_000 });
    const next = react(input({ summary: other }), first, () => 0.9);
    expect(next.line).toBe(first.line.replace('$700.00', '$800.00'));
  });

  it('updates the overspend, and swaps wording when mirroring stops being the cause', () => {
    const over = (n: number) => summary(TOTAL, { housing: TOTAL + n });
    const a = react(input({ summary: over(5_000), fromMirroring: true }), null, () => 0);
    const b = react(input({ summary: over(8_000), fromMirroring: true }), a, () => 0);
    expect(b.line).toContain('pushed this tab $80.00');
    const c = react(input({ summary: over(8_000) }), b, () => 0);
    expect(c.line).toBe(
      TRIGGERS.overBudget.lines[0]!({ left: '', over: '$80.00', jar: '', noun: '' }),
    );
  });

  it('never repeats a line twice in a row for a new event', () => {
    let prev = react(input({ lastDrop: drop({ id: 1 }) }), null);
    for (let id = 2; id < 200; id++) {
      const next = react(input({ lastDrop: drop({ id }) }), prev);
      expect(next.line).not.toBe(prev.line);
      prev = next;
    }
  });

  it('picks varied lines (variable reward)', () => {
    const seen = new Set<string>();
    let prev = null;
    for (let id = 1; id < 60; id++) {
      prev = react(input({ lastDrop: drop({ id }) }), prev);
      seen.add(prev.line);
    }
    expect(seen.size).toBe(TRIGGERS.neutral.lines.length);
  });

  it('welcomes the first drop the way the kit words it', () => {
    const s = summary(TOTAL, { groceries: 10_000 });
    const r = react(input({ summary: s, lastDrop: drop({ first: true }) }), null, () => 0);
    expect(r.line).toBe('Ooh, a grocery budget. $900.00 to go.');
  });

  it('names the overspend from mirroring', () => {
    const r = react(
      input({ summary: summary(TOTAL, { housing: 150_000 }), fromMirroring: true }),
      null,
    );
    expect(r.line).toContain('Household chips pushed this tab $500.00');
  });
});

describe('following advice', () => {
  it('stays smug for the drop that followed it, then moves on', () => {
    const s = summary(TOTAL, { debt: 5_000, savings: 5_000 });
    const followed = drop({ id: 2, jar: 'savings' });
    const advice = standingAdvice('savings', drop({ id: 1, jar: 'debt' }));
    expect(advice).toBe('savings');

    const smug = react(input({ summary: s, lastDrop: followed, advice }), null);
    expect(smug.trigger).toBe('smug');
    expect(react(input({ summary: s, lastDrop: followed, advice }), smug)).toBe(smug);

    const next = standingAdvice(advice, followed);
    expect(next).toBeNull();
    const again = drop({ id: 3, jar: 'savings' });
    expect(chooseTrigger(input({ summary: s, lastDrop: again, advice: next }))).toBe('neutral');
  });
});
