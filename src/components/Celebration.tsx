import { badgeDef } from '../logic/badges';
import type { BadgeId } from '../logic/badges';
import { gradeSplit, resultGroups } from '../logic/results';
import type { SharedSplit } from '../logic/share';
import { useTheme } from '../themes/useTheme';
import { Confetti } from './Confetti';
import { Dialog } from './Dialog';
import { Goblin } from './Goblin';
import { Medal } from './Medal';

interface ResultsCardProps {
  split: SharedSplit;
  poolName: string;
  newBadges: readonly BadgeId[];
  onShare: () => void;
  /** Try the finished jars against Two wild weeks. */
  onWild: () => void;
  onDone: () => void;
  /** Focus "Done" on open (the celebration dialog); off in the /kit gallery. */
  autoFocus?: boolean;
}

/** The calm ending (kit row 05): grade, category split, new badges, and what to do next. */
export function ResultsCard({
  split,
  poolName,
  newBadges,
  onShare,
  onWild,
  onDone,
  autoFocus = false,
}: ResultsCardProps) {
  const grade = gradeSplit(split, useTheme().noun);
  return (
    <section className="results-card" aria-labelledby="results-title">
      <div className="results-eyebrow">Results · {poolName}</div>
      <div className="results-grade-row">
        <div className="grade-chip" aria-label={`Grade ${grade.letter}`}>
          <span className="grade-ring" aria-hidden="true" />
          <span aria-hidden="true">{grade.letter}</span>
        </div>
        <div className="results-words">
          <h2 id="results-title" className="results-headline">
            {grade.headline}
          </h2>
          <p className="results-reason">{grade.reason}</p>
        </div>
      </div>
      <ul className="results-stats">
        {resultGroups(split).map((g) => (
          <li key={g.id}>
            <span className="swatch" style={{ background: g.color }} aria-hidden="true" />
            <span className="results-label">{g.label}</span>
            <span className="results-note">{g.note}</span>
            <span className="results-pct">{g.pct}%</span>
          </li>
        ))}
      </ul>
      {newBadges.length > 0 && (
        <div className="results-badges">
          <span className="results-badges-label">New badges</span>
          {newBadges.map((id) => (
            <span key={id} className="badge-pill">
              <Medal id={id} size={26} unlocking />
              {badgeDef(id).title}
            </span>
          ))}
        </div>
      )}
      <div className="results-actions">
        <button type="button" className="btn-card btn-card-solid btn-card-wide" onClick={onWild}>
          See if it survives two wild weeks
        </button>
        <button type="button" className="btn-card btn-card-outline" onClick={onShare}>
          Share my split
        </button>
        <button
          type="button"
          className="btn-card btn-card-outline"
          onClick={onDone}
          autoFocus={autoFocus}
        >
          Done till next payday
        </button>
      </div>
    </section>
  );
}

/** The victory stage on its own (used by /kit and inside the celebration). */
export function VictoryStage({ confetti }: { confetti: boolean }) {
  return (
    <div className="victory-stage">
      <Confetti still={!confetti} />
      <Goblin mood="victory" size={200} className="victory-goblin" />
      <div className="victory-label">Unemployed dollars</div>
      <div className="victory-number">$0.00</div>
      <div className="victory-line">Every dollar has a job.</div>
    </div>
  );
}

interface CelebrationProps extends ResultsCardProps {
  reducedMotion: boolean;
}

/**
 * Hitting $0.00: a 300ms beat, then a burst of chips and the victory goblin, and the
 * results card rises at 900ms. Timings are tokens, so reduced motion shows the end state.
 */
export function Celebration({ reducedMotion, ...card }: CelebrationProps) {
  return (
    <Dialog title="Every dollar has a job" hideTitle onClose={card.onDone} className="celebration">
      <div className="celebration-grid">
        <VictoryStage confetti={!reducedMotion} />
        <ResultsCard {...card} autoFocus />
      </div>
    </Dialog>
  );
}
