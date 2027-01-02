import { useEffect, useId, useState } from 'react';
import { IOS_APP, remindersOn, siteUrl, turnOffReminders, turnOnReminders } from '../ios/app';
import { paydayOf, paydayReminderIcs, upcomingPaydays } from '../logic/streaks';
import type { StreakState } from '../logic/streaks';

interface Props {
  streak: StreakState;
  anchor: string | null;
}

function downloadReminder(streak: StreakState, anchor: string) {
  const ics = paydayReminderIcs(paydayOf(streak.nextPeriod, anchor), siteUrl());
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'feed-the-jars-payday.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** The website hands over a calendar file. The iPhone app reminds you itself. */
export function PaydayReminder({ streak, anchor }: Props) {
  if (IOS_APP) return <AppReminder anchor={anchor} />;
  return (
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
  );
}

function AppReminder({ anchor }: { anchor: string | null }) {
  const noteId = useId();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    let open = true;
    remindersOn().then(
      (yes) => open && setOn(yes),
      () => undefined,
    );
    return () => {
      open = false;
    };
  }, []);

  async function change(want: boolean) {
    if (!anchor) return;
    setBusy(true);
    try {
      if (want) {
        const allowed = await turnOnReminders(upcomingPaydays(anchor, new Date()));
        setOn(allowed);
        setBlocked(!allowed);
      } else {
        await turnOffReminders();
        setOn(false);
      }
    } catch {
      setBlocked(want);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="settings-row">
      <label className="check">
        <input
          type="checkbox"
          checked={on}
          disabled={!anchor || busy}
          aria-describedby={noteId}
          onChange={(e) => void change(e.target.checked)}
        />
        Payday reminder
      </label>
      <p className="note" id={noteId} role="status">
        {blocked
          ? 'Notifications are off for Feed the Jars. Turn them on in the iPhone’s Settings app, then try again.'
          : 'One notification at 9 AM each payday. Nothing else, ever.'}
        {!anchor && ' Set a payday first.'}
      </p>
    </div>
  );
}
