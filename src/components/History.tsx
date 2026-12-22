import { describeActivity, undoActivity } from '../logic/activity';
import { JARS, poolLabel } from '../logic/config';
import type { PoolId } from '../logic/config';
import { formatTenths, percentTenths } from '../logic/game';
import { formatCents, formatCentsShort } from '../logic/money';
import { paydayRows } from '../logic/paydays';
import type { PaydayRow } from '../logic/paydays';
import type { SavedData } from '../logic/storage';
import { parseDay } from '../logic/streaks';
import { Dialog } from './Dialog';
import { SplitBar } from './SplitBar';

const dayText = (d: Date) =>
  d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

function changeText(change: number | null): string {
  if (change === null) return '';
  if (change === 0) return ', same as the payday before';
  const points = (Math.abs(change) / 10).toFixed(change % 10 === 0 ? 0 : 1);
  return `, ${change > 0 ? 'up' : 'down'} ${points} ${points === '1' ? 'point' : 'points'}`;
}

function PaydayCard({ row }: { row: PaydayRow }) {
  return (
    <li className="payday-card">
      <div className="payday-card-head">
        <strong>{dayText(parseDay(row.day))}</strong>
        <span>{formatCents(row.total)}</span>
      </div>
      <SplitBar
        parts={row.jars}
        unassigned={0}
        describe={(jar, w) =>
          `${JARS.find((j) => j.id === jar)?.name ?? 'Unassigned'}: ${formatCents(w)}`
        }
      />
      <p className="note">
        Savings {formatCentsShort(row.jars.savings)}, {formatTenths(row.savingsTenths)}
        {changeText(row.change)}
      </p>
      <details>
        <summary>All jars</summary>
        <ul className="payday-jars">
          {JARS.map((j) => (
            <li key={j.id}>
              <span className="payday-dot" style={{ background: j.color }} />
              <span>{j.name}</span>
              <span>
                {formatCentsShort(row.jars[j.id])} ·{' '}
                {formatTenths(percentTenths(row.jars[j.id], row.total))}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

interface Props {
  data: SavedData;
  pool: PoolId;
  nameOf: (by: string | null) => string;
  onUndo: (id: string) => void;
  onClose: () => void;
}

/** Past paydays for the tab on screen, and who changed what recently. */
export function HistoryDialog({ data, pool, nameOf, onUndo, onClose }: Props) {
  const rows = paydayRows(data.paydays, pool);
  const saved = rows.reduce((s, r) => s + r.jars.savings, 0);
  return (
    <Dialog title="History" onClose={onClose} className="history">
      <section aria-labelledby="history-paydays">
        <h3 id="history-paydays">Past paydays: {poolLabel(data.setup, pool)}</h3>
        {rows.length === 0 ? (
          <p className="note">
            Get this tab to $0.00 and that payday's split is kept here. Then dump the jars and start
            the next one.
          </p>
        ) : (
          <>
            <p className="note">
              {formatCents(saved)} put into Savings over {rows.length}{' '}
              {rows.length === 1 ? 'payday' : 'paydays'}.
            </p>
            <ul className="payday-list">
              {rows.map((r) => (
                <PaydayCard key={r.at} row={r} />
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="history-changes">
        <h3 id="history-changes">Recent changes</h3>
        {data.activity.length === 0 ? (
          <p className="note">Nothing yet. Every chip you or your household move shows up here.</p>
        ) : (
          <ul className="change-list">
            {data.activity.map((a) => {
              const text = describeActivity(a, data.setup);
              return (
                <li key={a.id} data-undone={a.undone || undefined}>
                  <div>
                    <p>
                      <strong>{nameOf(a.by)}</strong> {text}
                    </p>
                    <p className="note">
                      {new Date(a.at).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                      {a.undone && ' · undone'}
                    </p>
                  </div>
                  {undoActivity(data, a.id) && (
                    <button
                      type="button"
                      className="btn btn-quiet"
                      aria-label={`Undo: ${nameOf(a.by)} ${text}`}
                      onClick={() => onUndo(a.id)}
                    >
                      Undo
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Dialog>
  );
}
