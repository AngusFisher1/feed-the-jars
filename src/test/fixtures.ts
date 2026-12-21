import { JAR_IDS } from '../logic/config';
import type { JarId } from '../logic/config';
import type { PoolSummary } from '../logic/game';

/** A pool summary with the given jar totals (cents). Sample numbers only. */
export function summary(total: number, jars: Partial<Record<JarId, number>>): PoolSummary {
  const full = Object.fromEntries(JAR_IDS.map((j) => [j, jars[j] ?? 0])) as Record<JarId, number>;
  const allocated = Object.values(full).reduce((a, b) => a + b, 0);
  return { total, allocated, remaining: total - allocated, jars: full };
}
