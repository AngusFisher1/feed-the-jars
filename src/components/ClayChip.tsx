/** One clay chip lying down, seen from slightly above. 34 units wide, centered on its top face. */
const EDGE = 'M-17 0V6.1A17 8.8 0 0 0 17 6.1V0Z';
const BLOCKS_TOP =
  'M16.2 2.6A17 8.8 0 0 1 12.8 5.8L8.9 4.1A11.9 6.2 0 0 0 11.4 1.8ZM3.8 8.6A17 8.8 0 0 1 -3.3 8.7L-2.3 6.1A11.9 6.2 0 0 0 2.6 6ZM-12.5 6A17 8.8 0 0 1 -16.1 2.8L-11.3 2A11.9 6.2 0 0 0 -8.7 4.2ZM-16.2 -2.6A17 8.8 0 0 1 -12.8 -5.8L-8.9 -4.1A11.9 6.2 0 0 0 -11.4 -1.8ZM-3.8 -8.6A17 8.8 0 0 1 3.3 -8.7L2.3 -6.1A11.9 6.2 0 0 0 -2.6 -6ZM12.5 -6A17 8.8 0 0 1 16.1 -2.8L11.3 -2A11.9 6.2 0 0 0 8.7 -4.2Z';
const BLOCKS_SIDE =
  'M16.2 2.6A17 8.8 0 0 1 12.8 5.8V11.9A17 8.8 0 0 0 16.2 8.7ZM3.8 8.6A17 8.8 0 0 1 -3.3 8.7V14.8A17 8.8 0 0 0 3.8 14.7ZM-12.5 6A17 8.8 0 0 1 -16.1 2.8V8.9A17 8.8 0 0 0 -12.5 12.1Z';

interface ClayChipProps {
  /** The chip's color, usually a var(). Its shade and highlight are mixed from it. */
  color: string;
  /** Plain white rim instead of blocks: marks the second player's chips in couples mode. */
  plain?: boolean;
}

export function ClayChip({ color, plain = false }: ClayChipProps) {
  return (
    <g style={{ color }}>
      <path className="clay-side" d={EDGE} />
      <ellipse className={plain ? 'clay-block' : 'clay-face'} rx={17} ry={8.8} />
      {!plain && <path className="clay-block" d={BLOCKS_TOP} />}
      {!plain && <path className="clay-block-side" d={BLOCKS_SIDE} />}
      <ellipse className="clay-light" rx={plain ? 13.8 : 10.2} ry={plain ? 7 : 5.3} />
      <ellipse className="clay-face" cy={0.8} rx={plain ? 13.8 : 10.2} ry={plain ? 6.6 : 4.9} />
    </g>
  );
}
