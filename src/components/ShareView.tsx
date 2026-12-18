import { JARS } from '../logic/config';
import { formatTenths } from '../logic/game';
import type { SharedSplit } from '../logic/share';
import { SplitBar } from './SplitBar';

/** Read-only view of someone's shared split: percentages only, no dollars. */
export function ShareView({ split, onPlay }: { split: SharedSplit; onPlay: () => void }) {
  const placed = JARS.reduce((s, j) => s + split[j.id], 0);
  const unassigned = 1000 - placed;
  return (
    <main className="share-view">
      <div className="share-card">
        <p className="eyebrow">Someone shared their split</p>
        <h1 className="title">Feed the Jars</h1>
        <p className="lede">
          How they gave their dollars jobs. Percentages only: the actual amounts never leave their
          device.
        </p>
        <SplitBar
          parts={split}
          unassigned={unassigned}
          describe={(jar, w) =>
            `${jar === 'unassigned' ? 'Unassigned' : JARS.find((j) => j.id === jar)!.name} ${formatTenths(w)}`
          }
        />
        <ul className="share-list">
          {JARS.map((j) => (
            <li key={j.id}>
              <span className="swatch" style={{ background: j.color }} aria-hidden="true" />
              <span className="share-name">{j.name}</span>
              <span className="share-pct">{formatTenths(split[j.id])}</span>
            </li>
          ))}
          {unassigned > 0 && (
            <li>
              <span className="swatch swatch-empty" aria-hidden="true" />
              <span className="share-name">Still unemployed</span>
              <span className="share-pct">{formatTenths(unassigned)}</span>
            </li>
          )}
        </ul>
        <button type="button" className="btn btn-primary btn-big" onClick={onPlay}>
          Play
        </button>
      </div>
    </main>
  );
}
