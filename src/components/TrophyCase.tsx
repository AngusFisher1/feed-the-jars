import { useState } from 'react';
import { BADGES, BADGE_IDS, badgeDef } from '../logic/badges';
import type { BadgeId, ClosestBadge, EarnedBadges } from '../logic/badges';
import { parseDay } from '../logic/streaks';
import { Medal } from './Medal';

const dateLabel = (day: string) =>
  `${parseDay(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} payday`;

interface TrophyCaseProps {
  earned: EarnedBadges;
  closest: ClosestBadge | null;
}

/** Kit row 07: the shelf with gaps, a selected badge, and the closest one to unlock. */
export function TrophyCase({ earned, closest }: TrophyCaseProps) {
  const earnedIds = BADGE_IDS.filter((id) => earned[id]);
  const [selected, setSelected] = useState<BadgeId>(earnedIds.at(-1) ?? closest?.id ?? 'firstJob');
  const sel = badgeDef(selected);
  const selRecord = earned[selected];
  // Earned badges fill the shelf from the left, as in the kit; gaps follow.
  const ordered = [...BADGES].sort((a, b) => Number(!!earned[b.id]) - Number(!!earned[a.id]));
  const byRow = [ordered.slice(0, 4), ordered.slice(4, 8), ordered.slice(8, 12)];

  return (
    <div className="trophy">
      <section className="trophy-shelf-panel" aria-labelledby="shelf-title">
        <div className="shelf-head">
          <h3 id="shelf-title" className="shelf-title">
            Your shelf
          </h3>
          <div
            className="shelf-progress"
            role="progressbar"
            aria-label="Badges earned"
            aria-valuemin={0}
            aria-valuemax={12}
            aria-valuenow={earnedIds.length}
          >
            <div style={{ width: `${(earnedIds.length / 12) * 100}%` }} />
          </div>
          <div className="shelf-count">{earnedIds.length} of 12 earned</div>
        </div>
        {byRow.map((row, i) => (
          <div key={i} className="shelf-row">
            <div className="shelf-items">
              {row.map((b) => {
                const rec = earned[b.id];
                return (
                  <button
                    key={b.id}
                    type="button"
                    className="shelf-slot"
                    aria-pressed={selected === b.id}
                    onClick={() => setSelected(b.id)}
                    aria-label={`${b.title}, ${rec ? 'earned' : `locked: ${b.hint}`}`}
                  >
                    <Medal id={b.id} size={72} variant={rec ? 'earned' : 'mystery'} />
                    <span className={`slot-title${rec ? '' : ' is-locked'}`}>{b.title}</span>
                    <span className="slot-sub">
                      {rec
                        ? rec.paydays > 1
                          ? `x${rec.paydays}`
                          : dateLabel(rec.firstDay)
                        : b.hint}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="shelf-board" aria-hidden="true" />
          </div>
        ))}
      </section>

      <aside className="trophy-detail" aria-live="polite">
        <div className="detail-eyebrow">Selected</div>
        <Medal id={selected} size={132} variant={selRecord ? 'earned' : 'mystery'} />
        <h3 className="detail-title">{sel.title}</h3>
        <p className="detail-rule">
          {selRecord
            ? `${sel.rule} Earned on ${selRecord.paydays} ${selRecord.paydays === 1 ? 'payday' : 'paydays'}.`
            : `Locked. ${sel.hint}`}
        </p>
        {closest && (
          <>
            <div className="detail-divider" />
            <div className="detail-eyebrow">Closest next</div>
            <button type="button" className="closest" onClick={() => setSelected(closest.id)}>
              <Medal id={closest.id} size={52} faded />
              <span className="closest-body">
                <span className="closest-head">
                  <span>{badgeDef(closest.id).title}</span>
                  <span>{Math.round(closest.progress * 100)}%</span>
                </span>
                <span
                  className="closest-bar"
                  role="progressbar"
                  aria-label={`${badgeDef(closest.id).title} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(closest.progress * 100)}
                >
                  <span style={{ width: `${closest.progress * 100}%` }} />
                </span>
                <span className="closest-note">
                  {closest.paydaysLeft
                    ? `About ${closest.paydaysLeft} more ${closest.paydaysLeft === 1 ? 'payday' : 'paydays'} at your pace.`
                    : badgeDef(closest.id).hint}
                </span>
              </span>
            </button>
          </>
        )}
      </aside>
    </div>
  );
}
