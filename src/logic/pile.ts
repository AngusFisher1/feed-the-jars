import type { Cents } from './money';

/** Where a chip rests in the jar, in the jar drawing's own units (140 wide, table at 187). */
export interface Slot {
  x: number;
  y: number;
  rot: number;
}

/** Half the width of the mason jar's inside at a height: neck, sloped shoulder, straight sides. */
const halfWidth = (y: number) => (y < 48 ? 30 : y < 66 ? 30 + (y - 48) * 1.05 : 49);

/** The full jar, bottom row first, each row from the middle out. Seeded, so chips never reshuffle. */
function buildSlots(): Slot[] {
  let seed = 3;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const slots: Slot[] = [];
  for (let y = 170, row = 0; y >= 50; y -= 12.5, row++) {
    let w = halfWidth(y) - 17;
    let n = Math.max(1, Math.round((w * 2) / 27) + 1);
    if (row % 2 && n > 1) {
      w = n === 2 ? 0 : (w * (n - 2)) / (n - 1);
      n--;
    }
    const cells: Slot[] = [];
    for (let i = 0; i < n; i++) {
      cells.push({
        x: Math.round(
          (n === 1 ? 70 : 70 - w + (i * 2 * w) / (n - 1)) + (rnd() - 0.5) * 5 * (row % 2),
        ),
        y: Math.round(y + (rnd() - 0.5) * 4),
        rot: Math.round((rnd() - 0.5) * 34),
      });
    }
    slots.push(...cells.sort((a, b) => Math.abs(a.x - 70) - Math.abs(b.x - 70)));
  }
  return slots;
}

export const SLOTS = buildSlots();

/** Past the target, chips heap over the rim and two end up on the table. */
export const HEAP: Slot[] = [
  { x: 16, y: 184, rot: -14 },
  { x: 127, y: 186, rot: 10 },
  { x: 50, y: 35, rot: -12 },
  { x: 90, y: 35, rot: 14 },
  { x: 70, y: 34, rot: 4 },
  { x: 60, y: 25, rot: -20 },
  { x: 81, y: 25, rot: 12 },
  { x: 70, y: 17, rot: 8 },
];

export interface Piece<T> {
  chip: T;
  slot: Slot;
  key: string;
}

export interface Pile<T> {
  pieces: Piece<T>[];
  /** Chips with no piece of their own in the drawing. */
  hidden: number;
}

/**
 * Fill the jar to the height its money has reached. A chip worth a lot becomes several pieces of
 * its own color, so the pile shows amounts, never a color nobody played.
 */
export function pileUp<T extends { id: number; value: Cents }>(
  chips: T[],
  target: Cents,
  overflow: boolean,
): Pile<T> {
  const total = chips.reduce((s, c) => s + c.value, 0);
  const reached = target <= 0 || total >= target;
  // Lots of small chips can't make an unfinished jar look full.
  const room = reached ? SLOTS.length : SLOTS.length - 3;
  const pieces: Piece<T>[] = [];
  let sum = 0;
  let hidden = 0;
  for (const chip of chips) {
    sum += chip.value;
    const upTo = target <= 0 ? SLOTS.length : Math.round((sum / target) * SLOTS.length);
    const from = pieces.length;
    const end = Math.min(room, Math.max(from + 1, upTo));
    for (let i = from; i < end; i++) pieces.push({ chip, slot: SLOTS[i]!, key: `${chip.id}-${i}` });
    if (end <= from) hidden++;
  }
  if (overflow) {
    // The newest chip lands on top of the heap.
    HEAP.forEach((slot, i) => {
      const chip = chips[chips.length - 1 - ((HEAP.length - 1 - i) % chips.length)]!;
      pieces.push({ chip, slot, key: `${chip.id}-heap-${i}` });
    });
  }
  return { pieces, hidden };
}

/** One piece per chip, for couples mode, where counting your partner's chips is the game. */
export function layOut<T extends { id: number }>(chips: T[]): Pile<T> {
  const shown = chips.slice(0, SLOTS.length);
  return {
    pieces: shown.map((chip, i) => ({ chip, slot: SLOTS[i]!, key: String(chip.id) })),
    hidden: chips.length - shown.length,
  };
}
