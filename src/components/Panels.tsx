import { useId } from 'react';
import type { ClosestBadge, EarnedBadges } from '../logic/badges';
import { isDay, paydayOf, paydayReminderIcs } from '../logic/streaks';
import type { StreakState } from '../logic/streaks';
import type { Account } from '../sync/useAccount';
import { AccountSection } from './AccountSection';
import { Dialog } from './Dialog';
import { PaydayTrack, StreakSummary } from './Streaks';
import { TrophyCase } from './TrophyCase';

function downloadReminder(streak: StreakState, anchor: string) {
  const ics = paydayReminderIcs(
    paydayOf(streak.nextPeriod, anchor),
    new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
  );
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'feed-the-jars-payday.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

interface SettingsProps {
  account: Account;
  sound: boolean;
  anchor: string | null;
  streak: StreakState;
  onSound: (on: boolean) => void;
  onAnchor: (day: string) => void;
  onReplayTour: () => void;
  onEditSetup: () => void;
  onClose: () => void;
}

export function SettingsDialog({
  account,
  sound,
  anchor,
  streak,
  onSound,
  onAnchor,
  onReplayTour,
  onEditSetup,
  onClose,
}: SettingsProps) {
  const dateId = useId();
  return (
    <Dialog title="Settings" onClose={onClose} className="settings">
      <div className="settings-list">
        <label className="check">
          <input type="checkbox" checked={sound} onChange={(e) => onSound(e.target.checked)} />
          Sound effects
        </label>

        <div className="settings-row">
          <label htmlFor={dateId}>A recent payday</label>
          <input
            id={dateId}
            type="date"
            value={anchor ?? ''}
            onChange={(e) => isDay(e.target.value) && onAnchor(e.target.value)}
          />
          <p className="note">
            Paydays repeat every 2 weeks from this date. Streaks count paydays, not days.
          </p>
        </div>

        <div className="settings-row">
          <span className="settings-label">Payday reminder (optional)</span>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!anchor}
            onClick={() => anchor && downloadReminder(streak, anchor)}
          >
            Add to my calendar
          </button>
          <p className="note">
            One reminder each payday morning, from your own calendar app. Nothing else, ever.
            {!anchor && ' Set a payday first.'}
          </p>
        </div>

        <AccountSection account={account} />

        <div className="settings-actions">
          <button type="button" className="btn btn-quiet" onClick={onReplayTour}>
            Replay the tour
          </button>
          <button type="button" className="btn btn-quiet" onClick={onEditSetup}>
            Edit pay amounts
          </button>
        </div>
      </div>
    </Dialog>
  );
}

interface ProgressProps {
  streak: StreakState;
  anchor: string | null;
  checkedPeriods: readonly number[];
  current: number;
  earned: EarnedBadges;
  closest: ClosestBadge | null;
  onClose: () => void;
}

/** Paydays and trophies in one place (kit rows 07 and 09). */
export function ProgressDialog({
  streak,
  anchor,
  checkedPeriods,
  current,
  earned,
  closest,
  onClose,
}: ProgressProps) {
  return (
    <Dialog title="Trophy case" onClose={onClose} className="progress-dialog">
      {anchor ? (
        <div className="progress-streak">
          <StreakSummary streak={streak} anchor={anchor} />
          <PaydayTrack
            streak={streak}
            anchor={anchor}
            checkedPeriods={checkedPeriods}
            current={current}
          />
        </div>
      ) : (
        <p className="note">Finish a payday at $0.00 to start your payday streak.</p>
      )}
      <TrophyCase earned={earned} closest={closest} />
    </Dialog>
  );
}
