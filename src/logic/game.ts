import { CHIPS, JAR_IDS, POOL_IDS, chipDef } from './config';
import type { ChipKind, JarId, PoolId, Setup } from './config';
import type { Cents } from './money';

export interface ChipEntry {
  id: number;
  jar: JarId;
  value: Cents;
  kind: ChipKind;
  /** 'direct' = placed on this tab; 'mirror' = half of a Household chip. */
  source: 'direct' | 'mirror';
  /** For mirrors: the id of the Household chip that created this half. */
  parentId?: number;
}

export interface GameState {
  pools: Record<PoolId, ChipEntry[]>;
  nextId: number;
}

/*
 * Chip ids have to be unique across everyone sharing a household, and still sort in the order
 * chips were placed. So an id is a counter in the high part plus a random "lane" per open game
 * in the low part: counters keep the order, lanes keep two people's chips apart.
 */
export const ID_STEP = 2 ** 20;

export function newLane(): number {
  return Math.floor(Math.random() * ID_STEP);
}

/** The first free id after every chip in the game, in this lane. */
export function nextIdAfter(pools: GameState['pools'], lane: number): number {
  let max = 0;
  for (const p of POOL_IDS) for (const c of pools[p]) max = Math.max(max, c.id);
  return (Math.floor(max / ID_STEP) + 1) * ID_STEP + lane;
}

/**
 * Combine two people's jars chip by chip. `base` is the last version both had seen: a chip in
 * it that's gone from either side was taken out, and a chip that isn't in it is new. Both
 * people's moves survive, even in the same jar.
 */
export function mergeGame(local: GameState, remote: GameState, base: GameState): GameState {
  const pools = {} as GameState['pools'];
  for (const p of POOL_IDS) {
    const before = new Set(base.pools[p].map((c) => c.id));
    const mine = new Set(local.pools[p].map((c) => c.id));
    const theirs = new Set(remote.pools[p].map((c) => c.id));
    pools[p] = [
      ...remote.pools[p].filter((c) => mine.has(c.id) || !before.has(c.id)),
      ...local.pools[p].filter((c) => !theirs.has(c.id) && !before.has(c.id)),
    ].sort((a, b) => a.id - b.id);
  }
  // A mirrored half never outlives its Household chip.
  const parents = new Set(pools.household.map((c) => c.id));
  for (const t of MIRROR_TARGETS) {
    pools[t] = pools[t].filter((c) => c.source !== 'mirror' || parents.has(c.parentId ?? -1));
  }
  return { pools, nextId: nextIdAfter(pools, local.nextId % ID_STEP) };
}

export const MIRROR_TARGETS = ['partnerA', 'partnerB'] as const;

export function emptyGame(): GameState {
  return {
    pools: { household: [], partnerA: [], partnerB: [], bonus: [] },
    nextId: 1,
  };
}

export function allocated(state: GameState, pool: PoolId): Cents {
  return state.pools[pool].reduce((sum, c) => sum + c.value, 0);
}

export function remaining(state: GameState, setup: Setup, pool: PoolId): Cents {
  return setup.amounts[pool] - allocated(state, pool);
}

/** Value a chip would add right now. Rest = exactly what's left (may be <= 0). */
export function chipValue(kind: ChipKind, rem: Cents): Cents {
  const def = chipDef(kind);
  return def.value ?? rem;
}

/** A chip is usable only if it is worth something and not more than what's left. */
export function isChipEnabled(kind: ChipKind, rem: Cents): boolean {
  const v = chipValue(kind, rem);
  return v > 0 && v <= rem;
}

export function enabledChips(rem: Cents): ChipKind[] {
  return CHIPS.filter((c) => isChipEnabled(c.kind, rem)).map((c) => c.kind);
}

/** Split a Household amount 50/50; the odd cent goes to Partner A. */
export function splitHalf(value: Cents): { a: Cents; b: Cents } {
  const a = Math.ceil(value / 2);
  return { a, b: value - a };
}

/**
 * Drop a chip into a jar. Returns the same state object if the move is not
 * allowed (chip worth more than what's left, or nothing left).
 */
export function addChip(
  state: GameState,
  setup: Setup,
  pool: PoolId,
  jar: JarId,
  kind: ChipKind,
): GameState {
  const rem = remaining(state, setup, pool);
  if (!isChipEnabled(kind, rem)) return state;
  return putChip(state, pool, jar, kind, chipValue(kind, rem));
}

/** Add a chip of a known value, with its mirrored halves. The caller checks that it fits. */
export function putChip(
  state: GameState,
  pool: PoolId,
  jar: JarId,
  kind: ChipKind,
  value: Cents,
): GameState {
  const id = state.nextId;
  const pools = { ...state.pools };
  pools[pool] = [...pools[pool], { id, jar, value, kind, source: 'direct' }];
  let nextId = id + ID_STEP;

  if (pool === 'household') {
    const { a, b } = splitHalf(value);
    const halves: Record<(typeof MIRROR_TARGETS)[number], Cents> = { partnerA: a, partnerB: b };
    for (const target of MIRROR_TARGETS) {
      const half = halves[target];
      if (half <= 0) continue; // a 1-cent Rest chip gives B nothing
      pools[target] = [
        ...pools[target],
        { id: nextId, jar, value: half, kind, source: 'mirror', parentId: id },
      ];
      nextId += ID_STEP;
    }
  }
  return { pools, nextId };
}

function withoutMirrorsOf(list: ChipEntry[], parentIds: Set<number>): ChipEntry[] {
  return list.filter(
    (c) => !(c.source === 'mirror' && c.parentId !== undefined && parentIds.has(c.parentId)),
  );
}

/** Remove the most recent chip placed directly on this tab in this jar. */
export function undoJar(state: GameState, pool: PoolId, jar: JarId): GameState {
  const list = state.pools[pool];
  let idx = -1;
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i];
    if (c && c.jar === jar && c.source === 'direct') {
      idx = i;
      break;
    }
  }
  if (idx < 0) return state;
  const removed = list[idx]!;
  const pools = { ...state.pools };
  pools[pool] = list.filter((_, i) => i !== idx);
  if (pool === 'household') {
    const ids = new Set([removed.id]);
    for (const t of MIRROR_TARGETS) pools[t] = withoutMirrorsOf(pools[t], ids);
  }
  return { ...state, pools };
}

export function canUndo(state: GameState, pool: PoolId, jar: JarId): boolean {
  return state.pools[pool].some((c) => c.jar === jar && c.source === 'direct');
}

/**
 * Dump every chip placed directly on this tab. Household also removes its
 * mirrored halves from the partner tabs; partner tabs keep their mirrors.
 */
export function resetPool(state: GameState, pool: PoolId): GameState {
  const pools = { ...state.pools };
  const direct = state.pools[pool].filter((c) => c.source === 'direct');
  if (direct.length === 0) return state;
  pools[pool] = state.pools[pool].filter((c) => c.source !== 'direct');
  if (pool === 'household') {
    const ids = new Set(direct.map((c) => c.id));
    for (const t of MIRROR_TARGETS) pools[t] = withoutMirrorsOf(pools[t], ids);
  }
  return { ...state, pools };
}

export function jarTotals(state: GameState, pool: PoolId): Record<JarId, Cents> {
  const totals = Object.fromEntries(JAR_IDS.map((j) => [j, 0])) as Record<JarId, Cents>;
  for (const c of state.pools[pool]) totals[c.jar] += c.value;
  return totals;
}

export function jarChips(state: GameState, pool: PoolId, jar: JarId): ChipEntry[] {
  return state.pools[pool].filter((c) => c.jar === jar);
}

/** Share of the pool total in tenths of a percent (rounded, display only). */
export function percentTenths(part: Cents, total: Cents): number {
  if (total <= 0) return 0;
  return Math.round((part * 1000) / total);
}

export function formatTenths(t: number): string {
  return `${(t / 10).toFixed(t % 10 === 0 ? 0 : 1)}%`;
}

export interface PoolSummary {
  total: Cents;
  allocated: Cents;
  remaining: Cents;
  jars: Record<JarId, Cents>;
}

export function summarize(state: GameState, setup: Setup, pool: PoolId): PoolSummary {
  const alloc = allocated(state, pool);
  return {
    total: setup.amounts[pool],
    allocated: alloc,
    remaining: setup.amounts[pool] - alloc,
    jars: jarTotals(state, pool),
  };
}

export function isChipEntry(x: unknown): x is ChipEntry {
  if (!x || typeof x !== 'object') return false;
  const c = x as Partial<ChipEntry>;
  return (
    Number.isSafeInteger(c.id) &&
    Number.isSafeInteger(c.value) &&
    (JAR_IDS as readonly string[]).includes(c.jar as string) &&
    CHIPS.some((d) => d.kind === c.kind) &&
    (c.source === 'direct' || c.source === 'mirror')
  );
}

/** Light structural validation for data coming back out of storage. */
export function isGameState(x: unknown): x is GameState {
  if (!x || typeof x !== 'object') return false;
  const s = x as Partial<GameState>;
  if (typeof s.nextId !== 'number' || !s.pools || typeof s.pools !== 'object') return false;
  return POOL_IDS.every((p) => {
    const list = (s.pools as Record<string, unknown>)[p];
    return Array.isArray(list) && list.every(isChipEntry);
  });
}
