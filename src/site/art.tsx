import type { ReactNode } from 'react';
import { JarFront } from '../art/JarPicture';
import { ClayChip } from '../components/ClayChip';
import { GLASS } from '../components/Jar';
import { chipDef } from '../logic/config';
import type { ChipKind, JarId } from '../logic/config';
import { SLOTS } from '../logic/pile';

/** One chip lying in a scene. */
export function Chip({
  kind,
  x,
  y,
  rot = 0,
  scale = 1,
}: {
  kind: ChipKind;
  x: number;
  y: number;
  rot?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <ClayChip color={chipDef(kind).bg} />
    </g>
  );
}

/** A jar standing in a scene, with its base centered on x, y. */
export function SceneJar({
  jar,
  x,
  y,
  scale = 1,
  kinds = [],
  fill = 0,
  children,
}: {
  jar: JarId;
  x: number;
  y: number;
  scale?: number;
  /** Chip kinds to pile up, repeated until the jar is `fill` full (0 to 1). */
  kinds?: ChipKind[];
  fill?: number;
  children?: ReactNode;
}) {
  const pieces = kinds.length ? SLOTS.slice(0, Math.round(fill * SLOTS.length)) : [];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(-70 -186)`}>
      <ellipse className="jar-shadow" cx={70} cy={187} rx={62} ry={6} />
      <path className="jar-inside" d={`${GLASS}Z`} />
      {pieces.map((s, i) => (
        <Chip key={i} kind={kinds[i % kinds.length]!} x={s.x} y={s.y} rot={s.rot} />
      ))}
      <path className="jar-floor" d="M24 185H116L119 178H21Z" />
      <path className="jar-edge" d={GLASS} />
      <path className="jar-edge jar-thread" d="M38 39.5H102M38 45.5H102" />
      <path className="jar-light" d="M27 80C26 100 26 130 27 150" />
      <path className="jar-edge jar-rim" d="M38 34H102" />
      <JarFront jar={jar} />
      {children}
    </g>
  );
}
