import type { ReactNode } from 'react';
import { formatCents } from '../logic/money';
import { meterState } from '../logic/progress';

interface MeterProps {
  allocated: number;
  total: number;
  /** The still-unemployed nudge underlines the number with a dotted gold line. */
  nudging?: boolean;
  /** Line under the bar (pool total, percent assigned). */
  children?: ReactNode;
  label?: string;
}

/** Unemployed dollars meter, 6 stages from kit row 03. */
export function Meter({
  allocated,
  total,
  nudging = false,
  children,
  label = 'Unemployed dollars',
}: MeterProps) {
  const rem = total - allocated;
  const { stage, fillPct, tag } = meterState(allocated, total);
  return (
    <div className="meter" data-stage={stage}>
      <div className="meter-head">
        <span className="eyebrow">{label}</span>
        {tag && <span className="meter-tag">{tag}</span>}
      </div>
      <div className={`meter-number${nudging ? ' is-nudging' : ''}`} aria-live="polite">
        {formatCents(rem)}
        {nudging && <span className="meter-nudge-note"> still unemployed</span>}
      </div>
      <div
        className="meter-track"
        role="progressbar"
        aria-label="Progress toward every dollar having a job"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(fillPct)}
        aria-valuetext={tag ?? `${Math.round(fillPct)}%`}
      >
        <div className="meter-fill" style={{ width: `${fillPct}%` }} />
      </div>
      {children && <div className="sub">{children}</div>}
    </div>
  );
}
