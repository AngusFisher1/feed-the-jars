import type { Cents } from './money';

export const POOL_IDS = ['household', 'partnerA', 'partnerB', 'bonus'] as const;
export type PoolId = (typeof POOL_IDS)[number];

export const JAR_IDS = [
  'housing',
  'groceries',
  'cars',
  'bills',
  'debt',
  'savings',
  'fun',
  'cats',
] as const;
export type JarId = (typeof JAR_IDS)[number];

export interface JarDef {
  id: JarId;
  name: string;
  /** CSS color for inline styles; follows the theme. Canvas code reads the theme's palette. */
  color: string;
  /** Soft target as a whole percent of the pool. A guide for fill art, never a rule. */
  target: number;
}

export const JARS: readonly JarDef[] = [
  { id: 'housing', name: 'Housing', color: 'var(--jar-housing)', target: 30 },
  { id: 'groceries', name: 'Groceries', color: 'var(--jar-groceries)', target: 10 },
  { id: 'cars', name: 'Cars + gas', color: 'var(--jar-cars)', target: 8 },
  { id: 'bills', name: 'Bills', color: 'var(--jar-bills)', target: 12 },
  { id: 'debt', name: 'Debt smash', color: 'var(--jar-debt)', target: 10 },
  { id: 'savings', name: 'Savings', color: 'var(--jar-savings)', target: 15 },
  { id: 'fun', name: 'Fun money', color: 'var(--jar-fun)', target: 10 },
  { id: 'cats', name: 'Cat tax', color: 'var(--jar-cats)', target: 5 },
];

export const CHIP_KINDS = ['1k', '500', '100', '25', 'rest'] as const;
export type ChipKind = (typeof CHIP_KINDS)[number];

export interface ChipDef {
  kind: ChipKind;
  /** Fixed value in cents; null for the Rest chip. */
  value: Cents | null;
  label: string;
  /** CSS color for inline styles; follows the theme. */
  bg: string;
  fg: string;
}

export const CHIPS: readonly ChipDef[] = [
  { kind: '1k', value: 100_000, label: '$1K', bg: 'var(--chip-1k)', fg: '#ffffff' },
  { kind: '500', value: 50_000, label: '$500', bg: 'var(--chip-500)', fg: '#1d1d1d' },
  { kind: '100', value: 10_000, label: '$100', bg: 'var(--chip-100)', fg: '#ffffff' },
  { kind: '25', value: 2_500, label: '$25', bg: 'var(--chip-25)', fg: '#ffffff' },
  { kind: 'rest', value: null, label: 'Rest', bg: 'var(--chip-rest)', fg: '#1d1d1d' },
];

export function chipDef(kind: ChipKind): ChipDef {
  const def = CHIPS.find((c) => c.kind === kind);
  if (!def) throw new Error(`Unknown chip kind: ${kind}`);
  return def;
}

export interface Setup {
  partnerAName: string;
  partnerBName: string;
  amounts: Record<PoolId, Cents>;
}

/** Sample numbers only. Never put real salary data here. */
export const DEFAULT_SETUP: Setup = {
  partnerAName: 'Partner A',
  partnerBName: 'Partner B',
  amounts: {
    partnerA: 500_000,
    partnerB: 480_000,
    household: 980_000,
    bonus: 980_000,
  },
};

export function poolLabel(setup: Setup, pool: PoolId): string {
  switch (pool) {
    case 'household':
      return 'Household';
    case 'partnerA':
      return setup.partnerAName.trim() || 'Partner A';
    case 'partnerB':
      return setup.partnerBName.trim() || 'Partner B';
    case 'bonus':
      return 'Bonus checks';
  }
}
