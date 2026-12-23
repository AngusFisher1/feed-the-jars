import { Mark } from '../art/Mark';
import { goblinShapes } from '../art/goblinShapes';
import { Character } from '../components/Goblin';
import { Chip, SceneJar } from '../site/art';

/*
 * The app icon and the images other sites show when someone shares a link. They're drawn with the
 * game's own art; scripts/make-images.mjs photographs them, so they can't fall behind it.
 */
const SIZES: Record<string, [number, number]> = {
  icon: [512, 512],
  mark: [64, 64],
  social: [1280, 640],
  og: [1200, 630],
  banner: [1280, 420],
};

/** The goblin over three full jars, on a lamplit table. 640 wide, table edge at the bottom. */
function Table() {
  return (
    <>
      <Character shapes={goblinShapes('victory')} x={330} y={508} size={400} />
      <SceneJar jar="housing" x={118} y={532} scale={1.32} kinds={['1k', '500']} fill={0.92} />
      <SceneJar jar="cats" x={540} y={532} scale={1.32} kinds={['25', '100']} fill={0.8} />
      <SceneJar jar="savings" x={330} y={562} scale={0.98} kinds={['100', '500', '1k']} fill={1} />
      <Chip kind="500" x={228} y={566} rot={-6} scale={1.5} />
      <Chip kind="25" x={432} y={572} rot={8} scale={1.5} />
    </>
  );
}

export function Picture({ name }: { name: string }) {
  const [w, h] = SIZES[name] ?? SIZES.icon!;
  if (name === 'icon' || name === 'mark') {
    return (
      <div id="picture" style={{ width: w, height: h, background: '#0e3b2c' }}>
        {name === 'mark' ? (
          <Mark />
        ) : (
          <svg viewBox="-8 -16 80 80" width={w} height={h}>
            <path d="M-8 -16H72V64H-8Z" fill="#0e3b2c" />
            <path d="M-8 -16H72L-8 50Z" fill="#14503b" />
            <Mark />
          </svg>
        )}
      </div>
    );
  }
  const small = name === 'banner';
  const table = h - 116;
  return (
    <svg id="picture" viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ display: 'block' }}>
      <defs>
        <radialGradient id="lamp" cx="0.62" cy="0.3" r="0.62">
          <stop offset="0" stopColor="#ffd67a" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffd67a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={`M0 0H${w}V${h}H0Z`} fill="#0e3b2c" />
      <path d={`M0 0H${w}V${h}H0Z`} fill="url(#lamp)" />
      <path d={`M0 ${table}H${w}V${h}H0Z`} fill="#17563f" />
      <path d={`M0 ${h - 34}H${w}V${h}H0Z`} fill="#6d4022" />
      <path d={`M0 ${h - 34}H${w}V${h - 26}H0Z`} fill="#b98049" />
      <g
        transform={
          small
            ? `translate(770 ${h - 34 - 596 * 0.66}) scale(0.66)`
            : `translate(${w - 660} ${h - 34 - 596})`
        }
      >
        <Table />
      </g>
      <g
        fill="#f6f1e3"
        style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.03em' }}
        fontSize={small ? 122 : 142}
      >
        <text x={64} y={small ? 142 : 216}>
          Feed
        </text>
        <text x={64} y={small ? 252 : 346}>
          the Jars
        </text>
      </g>
      <text
        x={70}
        y={small ? 296 : 422}
        fill="#f6f1e3"
        fontSize={small ? 25 : 28}
        fontWeight={600}
        style={{ fontFamily: 'var(--font-body)' }}
      >
        Give every dollar a job.
      </text>
    </svg>
  );
}
