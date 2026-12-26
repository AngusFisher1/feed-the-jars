import { useId } from 'react';
import type { ClosestBadge, EarnedBadges } from '../logic/badges';
import { isDay } from '../logic/streaks';
import type { StreakState } from '../logic/streaks';
import { IOS_APP, siteUrl } from '../ios/app';
import type { Account } from '../sync/useAccount';
import { AccountSection } from './AccountSection';
import { Dialog } from './Dialog';
import { PaydayReminder } from './PaydayReminder';
import { PaydayTrack, StreakSummary } from './Streaks';
import { TrophyCase } from './TrophyCase';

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

        <PaydayReminder streak={streak} anchor={anchor} />

        <AccountSection account={account} />

        <div className="settings-actions">
          <button type="button" className="btn btn-quiet" onClick={onReplayTour}>
            Replay the tour
          </button>
          <button type="button" className="btn btn-quiet" onClick={onEditSetup}>
            Edit pay amounts
          </button>
        </div>

        {IOS_APP && (
          <p className="note">
            <a href={`${siteUrl()}privacy/`} target="_blank" rel="noreferrer">
              Privacy policy
            </a>
          </p>
        )}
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
