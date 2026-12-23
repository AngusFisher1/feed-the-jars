import { describe, expect, it } from 'vitest';
import { HEAP, SLOTS, layOut, pileUp } from './pile';

const chips = (...values: number[]) => values.map((value, id) => ({ id, value }));

describe('the pile in a jar', () => {
  it('rises with the money, not the number of chips', () => {
    const half = SLOTS.length / 2;
    const one = pileUp(chips(500), 1000, false).pieces;
    const many = pileUp(chips(100, 100, 100, 100, 100), 1000, false).pieces;
    expect(Math.abs(one.length - half)).toBeLessThanOrEqual(1);
    expect(many).toHaveLength(one.length);
    expect(pileUp(chips(1000), 1000, false).pieces).toHaveLength(SLOTS.length);
    expect(pileUp([], 1000, false).pieces).toHaveLength(0);
  });

  it('leaves the chips already in the jar where they are when another lands', () => {
    const before = pileUp(chips(200, 100), 1000, false).pieces;
    const after = pileUp(chips(200, 100, 300), 1000, false).pieces;
    expect(after.slice(0, before.length)).toEqual(before);
  });

  it('never looks full before the target, and counts the chips it had no room for', () => {
    const { pieces, hidden } = pileUp(chips(...Array(60).fill(10)), 1000, false);
    expect(pieces.length).toBeLessThan(SLOTS.length);
    expect(new Set(pieces.map((p) => p.chip.id)).size + hidden).toBe(60);
  });

  it('heaps only chips from the jar, newest on top, each with its own key', () => {
    const { pieces } = pileUp(chips(900, 700), 1000, true);
    expect(pieces).toHaveLength(SLOTS.length + HEAP.length);
    expect(pieces.at(-1)!.chip.id).toBe(1);
    expect(new Set(pieces.map((p) => p.key)).size).toBe(pieces.length);
  });

  it('shows couples exactly one piece per chip', () => {
    expect(layOut(chips(1000, 25, 25)).pieces).toHaveLength(3);
    expect(layOut(chips(...Array(SLOTS.length + 4).fill(1))).hidden).toBe(4);
  });
});
