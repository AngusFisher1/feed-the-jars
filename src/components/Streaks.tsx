import type { CSSProperties } from 'react';
import { CHIPS } from '../logic/config';
import type { ChipKind } from '../logic/config';
import { paydayOf } from '../logic/streaks';
import type { StackChip, StreakState } from '../logic/streaks';

/** The darker edge under each chip. Themes set --chip-side-*; the hex values are the goblin's. */
const SIDES: Record<ChipKind, string> = {
  '1k': 'var(--chip-side-1k, #4b33b0)',
  '500': 'var(--chip-side-500, #b86a1c)',
  '100': 'var(--chip-side-100, #1f4f9e)',
  '25': 'var(--chip-side-25, #8d1e4f)',
  rest: 'var(--chip-side-rest, #b8932a)',
};
const ORDER = [0, 2, 1, 3, 2, 4]; // $1K, $100, $500, $25, $100, Rest: the kit's stack

/** A stack of chips seen from the side, one per payday; a grey chip marks a pause (row 09). */
export function StreakStack({ stack, max = 12 }: { stack: readonly StackChip[]; max?: number }) {
  const shown = stack.slice(-max);
  return (
    <div className="streak-stack" aria-hidden="true">
      {shown.map((c, i) => {
        const def = CHIPS[ORDER[i % ORDER.length]!]!;
        const style =
          c === 'miss'
            ? ({
                '--top': 'var(--chip-miss, #3d5a4d)',
                '--side': 'var(--chip-miss-side, #2a4136)',
              } as CSSProperties)
            : ({ '--top': def.bg, '--side': SIDES[def.kind] } as CSSProperties);
        return (
          <span key={i} className={`stack-chip${c === 'miss' ? ' is-miss' : ''}`} style={style} />
        );
      })}
    </div>
  );
}

const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const longDate = (d: Date) =>
  d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

interface StreakPanelProps {
  streak: StreakState;
  anchor: string;
  checkedPeriods: readonly number[];
  current: number;
}

export function StreakSummary({ streak, anchor }: Pick<StreakPanelProps, 'streak' | 'anchor'>) {
  const next = longDate(paydayOf(streak.nextPeriod, anchor));
  if (streak.status === 'paused') {
    return (
      <div className="streak-card">
        <StreakStack stack={streak.stack} />
        <div className="streak-words">
          <div className="eyebrow">Missed a payday</div>
          <div className="streak-headline">Life happens. Your stack is saved.</div>
          <p className="streak-note">
            {streak.count} {streak.count === 1 ? 'payday stays' : 'paydays stay'} put. Check in next
            payday to keep building.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="streak-card">
      <StreakStack stack={streak.stack} />
      <div className="streak-words">
        <div className="eyebrow">{streak.status === 'new' ? 'Paydays' : 'Active'}</div>
        <div className="streak-count">{streak.count}</div>
        <div className="streak-unit">
          {streak.status === 'new'
            ? 'paydays so far'
            : streak.run === streak.count
              ? `${streak.count === 1 ? 'payday' : 'paydays'} in a row`
              : `paydays · ${streak.run} in a row`}
        </div>
        <p className="streak-note">
          {streak.status === 'new'
            ? 'Finish a payday at $0.00 to start your stack.'
            : streak.checkedInThisPeriod
              ? `This payday is done. Next check-in: ${next}.`
              : `Next check-in: ${next}.`}
        </p>
      </div>
    </div>
  );
}

/** Eight paydays around now: checked in, next, upcoming (row 09 "Payday track"). */
export function PaydayTrack({ streak, anchor, checkedPeriods, current }: StreakPanelProps) {
  // Start at the first check-in (nothing before it was ever skipped), showing up to 6 past paydays.
  const firstCheckIn = checkedPeriods.length > 0 ? Math.min(...checkedPeriods) : streak.nextPeriod;
  const first = Math.max(firstCheckIn, streak.nextPeriod - 6);
  const cells = Array.from({ length: 8 }, (_, i) => first + i);
  const done = new Set(checkedPeriods);
  return (
    <ol className="payday-track" aria-label="Paydays, every 2 weeks">
      {cells.map((p) => {
        const status = done.has(p)
          ? 'done'
          : p === streak.nextPeriod
            ? 'next'
            : p < current
              ? 'paused'
              : 'upcoming';
        const label = {
          done: 'Checked in',
          next: 'Next payday',
          paused: 'Skipped',
          upcoming: 'Upcoming',
        }[status];
        return (
          <li key={p} className="payday-cell" data-status={status}>
            <span className="payday-dot" aria-hidden="true">
              {status === 'done' && (
                <svg width="16" height="16" viewBox="0 0 16 16">
                  <path
                    d="M3 8.5 L6.5 12 L13 4.5"
                    stroke="#1d1d1d"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span className="payday-date">{shortDate(paydayOf(p, anchor))}</span>
            <span className="payday-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
