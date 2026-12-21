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
  color: string;
  /** Soft target as a whole percent of the pool. A guide for fill art, never a rule. */
  target: number;
}

export const JARS: readonly JarDef[] = [
  { id: 'housing', name: 'Housing', color: '#ff8a65', target: 30 },
  { id: 'groceries', name: 'Groceries', color: '#aed581', target: 10 },
  { id: 'cars', name: 'Cars + gas', color: '#4fc3f7', target: 8 },
  { id: 'bills', name: 'Bills', color: '#ce93d8', target: 12 },
  { id: 'debt', name: 'Debt smash', color: '#ef5350', target: 10 },
  { id: 'savings', name: 'Savings', color: '#ffd54f', target: 15 },
  { id: 'fun', name: 'Fun money', color: '#f48fb1', target: 10 },
  { id: 'cats', name: 'Cat tax', color: '#bcaaa4', target: 5 },
];

export const CHIP_KINDS = ['1k', '500', '100', '25', 'rest'] as const;
export type ChipKind = (typeof CHIP_KINDS)[number];

export interface ChipDef {
  kind: ChipKind;
  /** Fixed value in cents; null for the Rest chip. */
  value: Cents | null;
  label: string;
  bg: string;
  fg: string;
}

export const CHIPS: readonly ChipDef[] = [
  { kind: '1k', value: 100_000, label: '$1K', bg: '#6b4de6', fg: '#ffffff' },
  { kind: '500', value: 50_000, label: '$500', bg: '#f39a3a', fg: '#1d1d1d' },
  { kind: '100', value: 10_000, label: '$100', bg: '#2f6fd6', fg: '#ffffff' },
  { kind: '25', value: 2_500, label: '$25', bg: '#c2306e', fg: '#ffffff' },
  { kind: 'rest', value: null, label: 'Rest', bg: '#f2c94c', fg: '#1d1d1d' },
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
