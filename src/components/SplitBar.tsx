import { JARS } from '../logic/config';
import type { JarId } from '../logic/config';

/** Stacked bar colored by jar. `parts` are any non-negative weights. */
export function SplitBar({
  parts,
  unassigned,
  describe,
}: {
  parts: Record<JarId, number>;
  unassigned: number;
  describe: (jar: JarId | 'unassigned', weight: number) => string;
}) {
  const segs = JARS.filter((j) => parts[j.id] > 0);
  const label = segs.map((j) => describe(j.id, parts[j.id])).join(', ') || 'Nothing placed yet';
  return (
    <div className="split-bar" role="img" aria-label={`The split: ${label}`}>
      {segs.map((j) => (
        <div
          key={j.id}
          className="split-seg"
          title={describe(j.id, parts[j.id])}
          style={{ flexGrow: parts[j.id], background: j.color }}
        />
      ))}
      {unassigned > 0 && segs.length > 0 && (
        <div
          className="split-seg"
          title={describe('unassigned', unassigned)}
          style={{ flexGrow: unassigned, background: 'transparent' }}
        />
      )}
    </div>
  );
}
