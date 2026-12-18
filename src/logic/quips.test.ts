import { describe, expect, it } from 'vitest';
import { JAR_IDS } from './config';
import type { JarId } from './config';
import type { PoolSummary } from './game';
import { goblinQuip } from './quips';

function summary(total: number, jars: Partial<Record<JarId, number>>): PoolSummary {
  const full = Object.fromEntries(JAR_IDS.map((j) => [j, jars[j] ?? 0])) as Record<JarId, number>;
  const allocated = Object.values(full).reduce((a, b) => a + b, 0);
  return { total, allocated, remaining: total - allocated, jars: full };
}

describe('goblinQuip priority', () => {
  it('nothing placed', () => {
    expect(goblinQuip(summary(100_000, {})).id).toBe('empty');
  });

  it('over budget beats everything else, with the dollar amount', () => {
    const q = goblinQuip(summary(100_000, { housing: 150_000 }), { fromMirroring: true });
    expect(q.id).toBe('overBudget');
    expect(q.mood).toBe('angry');
    expect(q.text).toContain('$500.00');
  });

  it('all placed with savings + debt >= 20% is proud', () => {
    const q = goblinQuip(summary(100_000, { housing: 80_000, savings: 10_000, debt: 10_000 }));
    expect(q.id).toBe('doneProud');
    expect(q.mood).toBe('happy');
  });

  it('all placed, fun beats savings: grudging', () => {
    expect(goblinQuip(summary(100_000, { housing: 85_000, fun: 10_000, savings: 5_000 })).id).toBe(
      'doneGrudging',
    );
  });

  it('all placed otherwise: only X%', () => {
    const q = goblinQuip(summary(100_000, { housing: 90_000, savings: 10_000 }));
    expect(q.id).toBe('doneFine');
    expect(q.text).toContain('only 10%');
  });

  it('cats outspending groceries', () => {
    expect(goblinQuip(summary(100_000, { cats: 2_500 })).id).toBe('catsOverGroceries');
  });

  it('fun over 30%', () => {
    expect(goblinQuip(summary(100_000, { fun: 30_100 })).id).toBe('funHeavy');
    expect(goblinQuip(summary(100_000, { fun: 30_000 })).id).not.toBe('funHeavy');
  });

  it('housing over 35%', () => {
    expect(goblinQuip(summary(100_000, { housing: 35_100 })).id).toBe('housingHeavy');
  });

  it('debt but no savings', () => {
    expect(goblinQuip(summary(100_000, { debt: 10_000 })).id).toBe('debtNoSavings');
  });

  it('under $25 left: grab the Rest chip', () => {
    const q = goblinQuip(summary(100_000, { housing: 30_000, groceries: 50_000, bills: 19_990 }));
    expect(q.id).toBe('almostDone');
    expect(q.text).toContain('$0.10');
  });

  it('default: still unemployed', () => {
    const q = goblinQuip(summary(100_000, { groceries: 10_000 }));
    expect(q.id).toBe('default');
    expect(q.text).toContain('$900.00 is still unemployed');
  });
});
