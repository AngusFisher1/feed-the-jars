import { JARS, JAR_IDS, POOL_IDS, poolLabel } from './config';
import type { JarId, PoolId, Setup } from './config';
import { MIRROR_TARGETS, isChipEntry, remaining } from './game';
import type { ChipEntry, GameState } from './game';
import { formatCentsShort } from './money';
import type { Cents } from './money';

/* Who changed what in the household, newest first, with enough detail to undo each one. */

export type ChipsByPool = Partial<Record<PoolId, ChipEntry[]>>;

interface Base {
  id: string;
  /** Milliseconds since 1970. */
  at: number;
  /** Account id of whoever did it; null when nobody was signed in on that device. */
  by: string | null;
  undone?: boolean;
}

export type ChipActivity = Base & {
  kind: 'add' | 'take' | 'dump';
  pool: PoolId;
  /** Null for a dump, which empties every jar on the tab. */
  jar: JarId | null;
  amount: Cents;
  /** The chips that moved, including mirrored halves on the partner tabs. */
  chips: ChipsByPool;
};
export type PayActivity = Base & { kind: 'pay'; before: Setup; after: Setup };
export type Activity = ChipActivity | PayActivity;

/** The whole log stays under this many characters, so it never crowds out the budget itself. */
export const MAX_LOG_CHARS = 60_000;
export const MAX_LOG = 60;

/** Id, time and author for a change being made right now. */
export function stamp(by: string | null): Base {
  const at = Date.now();
  return { id: `${at.toString(36)}-${Math.random().toString(36).slice(2, 10)}`, at, by };
}

function sortAndTrim(list: Activity[]): Activity[] {
  const sorted = [...list].sort((a, b) => b.at - a.at || (a.id < b.id ? 1 : -1));
  const out: Activity[] = [];
  let size = 0;
  for (const a of sorted) {
    size += JSON.stringify(a).length;
    if (out.length === MAX_LOG || (out.length > 0 && size > MAX_LOG_CHARS)) break;
    out.push(a);
  }
  return out;
}

/** Everything in either list. Undone anywhere means undone. */
export function mergeActivity(a: readonly Activity[], b: readonly Activity[]): Activity[] {
  const byId = new Map<string, Activity>();
  for (const x of [...a, ...b]) {
    const seen = byId.get(x.id);
    const merged = seen ? { ...seen, by: seen.by ?? x.by } : x;
    byId.set(x.id, seen?.undone || x.undone ? { ...merged, undone: true } : merged);
  }
  return sortAndTrim([...byId.values()]);
}

/** Chips in `a` that aren't in `b`, per pool. */
function chipsOnlyIn(a: GameState, b: GameState): ChipsByPool {
  const out: ChipsByPool = {};
  for (const p of POOL_IDS) {
    const other = new Set(b.pools[p].map((c) => c.id));
    const chips = a.pools[p].filter((c) => !other.has(c.id));
    if (chips.length > 0) out[p] = chips;
  }
  return out;
}

const sum = (chips: readonly ChipEntry[] = []) => chips.reduce((s, c) => s + c.value, 0);

/** Log a chip move by comparing the game before and after. Nothing moved, nothing logged. */
export function logChips(
  log: readonly Activity[],
  before: GameState,
  after: GameState,
  entry: Base & { kind: ChipActivity['kind']; pool: PoolId; jar: JarId | null },
): Activity[] {
  const chips = entry.kind === 'add' ? chipsOnlyIn(after, before) : chipsOnlyIn(before, after);
  const amount = sum(chips[entry.pool]);
  return amount > 0 ? sortAndTrim([{ ...entry, amount, chips }, ...log]) : [...log];
}

const sameSetup = (a: Setup, b: Setup) =>
  a.partnerAName === b.partnerAName &&
  a.partnerBName === b.partnerBName &&
  POOL_IDS.every((p) => a.amounts[p] === b.amounts[p]);

export function logPay(
  log: readonly Activity[],
  before: Setup,
  after: Setup,
  entry: Base,
): Activity[] {
  if (sameSetup(before, after)) return [...log];
  return sortAndTrim([{ ...entry, kind: 'pay', before, after }, ...log]);
}

interface Budget {
  setup: Setup;
  game: GameState;
  activity: Activity[];
}

/**
 * Undo one change, whoever made it, leaving everything since in place. Returns null when it
 * can't be undone any more: the chips have moved on, or putting them back wouldn't fit.
 */
export function undoActivity<T extends Budget>(d: T, id: string): T | null {
  const a = d.activity.find((x) => x.id === id);
  if (!a || a.undone) return null;
  const activity = d.activity.map((x) => (x.id === id ? { ...x, undone: true } : x));

  if (a.kind === 'pay') {
    return sameSetup(d.setup, a.after) ? { ...d, setup: a.before, activity } : null;
  }

  const pools = { ...d.game.pools };
  if (a.kind === 'add') {
    const own = new Set((a.chips[a.pool] ?? []).map((c) => c.id));
    if (!pools[a.pool].some((c) => own.has(c.id))) return null;
    for (const p of POOL_IDS) {
      const gone = new Set((a.chips[p] ?? []).map((c) => c.id));
      pools[p] = pools[p].filter((c) => !gone.has(c.id));
    }
    return { ...d, game: { ...d.game, pools }, activity };
  }

  const back = a.chips[a.pool] ?? [];
  const present = new Set(pools[a.pool].map((c) => c.id));
  if (back.some((c) => present.has(c.id))) return null;
  if (sum(back) > remaining(d.game, d.setup, a.pool)) return null;
  for (const p of POOL_IDS) {
    // Same ids as before, so two people undoing the same thing puts the chips back once.
    if (a.chips[p]) pools[p] = [...pools[p], ...a.chips[p]].sort((x, y) => x.id - y.id);
  }
  // Bring back mirrored halves only alongside their Household chip.
  const parents = new Set(pools.household.map((c) => c.id));
  for (const t of MIRROR_TARGETS) {
    pools[t] = pools[t].filter((c) => c.source !== 'mirror' || parents.has(c.parentId ?? -1));
  }
  return { ...d, game: { ...d.game, pools }, activity };
}

const jarName = (id: JarId | null) => JARS.find((j) => j.id === id)?.name ?? 'a jar';

/** "added $500 to Savings (Household)": reads on from a name. */
export function describeActivity(a: Activity, setup: Setup): string {
  if (a.kind === 'pay') {
    const pools = POOL_IDS.filter((p) => a.before.amounts[p] !== a.after.amounts[p]);
    if (pools.length === 0) return 'changed the partner names';
    // Household and Bonus usually just follow the partners' pay, so name the cause.
    const partners = pools.filter((p) => p === 'partnerA' || p === 'partnerB');
    return (partners.length > 0 ? partners : pools)
      .map(
        (p, i) =>
          `${i === 0 ? 'changed ' : ''}${poolLabel(a.after, p)} from ${formatCentsShort(a.before.amounts[p])} to ${formatCentsShort(a.after.amounts[p])}`,
      )
      .join(' and ');
  }
  const where = poolLabel(setup, a.pool);
  const money = formatCentsShort(a.amount);
  if (a.kind === 'add') return `added ${money} to ${jarName(a.jar)} (${where})`;
  if (a.kind === 'take') return `took ${money} out of ${jarName(a.jar)} (${where})`;
  return `dumped the ${where} jars (${money})`;
}

/** A first name for someone in the household: the partner name their email starts with, if any. */
export function memberName(email: string | null, setup: Setup): string {
  if (!email) return 'Someone';
  const local = email.split('@')[0]!;
  const match = [setup.partnerAName, setup.partnerBName].find((n) => {
    const first = n.trim().split(/\s+/)[0]!.toLowerCase();
    return first.length > 2 && local.toLowerCase().startsWith(first);
  });
  return match?.trim() ?? local;
}

export function parseActivity(x: unknown, isSetup: (x: unknown) => x is Setup): Activity[] {
  if (!Array.isArray(x)) return [];
  const ok = (e: unknown): e is Activity => {
    if (!e || typeof e !== 'object') return false;
    const a = e as Partial<Omit<ChipActivity, 'kind'>> &
      Partial<Omit<PayActivity, 'kind'>> & { kind?: string };
    if (typeof a.id !== 'string' || !Number.isFinite(a.at)) return false;
    if (a.by !== null && typeof a.by !== 'string') return false;
    if (a.kind === 'pay') return isSetup(a.before) && isSetup(a.after);
    return (
      ['add', 'take', 'dump'].includes(a.kind ?? '') &&
      POOL_IDS.includes(a.pool as PoolId) &&
      (a.jar === null || JAR_IDS.includes(a.jar as JarId)) &&
      Number.isSafeInteger(a.amount) &&
      !!a.chips &&
      typeof a.chips === 'object' &&
      Object.entries(a.chips).every(
        ([p, chips]) =>
          POOL_IDS.includes(p as PoolId) && Array.isArray(chips) && chips.every(isChipEntry),
      )
    );
  };
  return sortAndTrim(x.filter(ok));
}
