import type { ReactNode } from 'react';
import { Character } from '../components/Goblin';
import type { Trigger } from '../logic/reactions';
import { TRIGGERS } from '../logic/reactions';
import type { Theme } from '../themes';
import type { ThemeId } from '../themes/ids';
import { Chip, SceneJar } from './art';

const BACK = 'color-mix(in srgb, var(--felt) 80%, var(--muted))';
const BACK_DARK = 'color-mix(in srgb, var(--felt) 90%, var(--muted))';
const WOOD = '#7a4a28';
const WOOD_DARK = '#553020';
const WOOD_LIGHT = '#a8703f';

/** A few big shapes behind each character, in the theme's own colors. The floor is at y 350. */
const SETS: Record<ThemeId, ReactNode> = {
  /** A counting desk with pigeonholes. */
  goblin: (
    <>
      <path d="M52 96L370 90L376 350H48Z" fill={WOOD_DARK} />
      <path d="M62 106L360 100L364 230L60 234Z" fill="#3a2117" />
      <path
        d="M134 104L136 232M212 103V231M288 102L286 230M62 168L362 164"
        stroke={WOOD}
        strokeWidth="9"
      />
      <path
        d="M78 160V126L118 122V160ZM232 159V134H272V159ZM304 226L300 180L350 176L352 226Z"
        fill="#d9cba6"
      />
      <path d="M84 152H112M238 150H266M308 200H344" stroke="#a89a75" strokeWidth="4" />
      <path d="M40 90L382 82L384 98L40 106Z" fill={WOOD_LIGHT} />
    </>
  ),
  /** A porthole with a planet in it. */
  astronaut: (
    <>
      <path
        d="M210 40C300 38 356 100 356 184C356 268 296 326 210 326C124 326 62 266 62 184C62 102 122 42 210 40Z"
        fill={BACK}
      />
      <path
        d="M210 64C288 62 332 116 332 184C332 254 284 302 210 302C136 302 86 252 86 184C86 116 134 66 210 64Z"
        fill="#090b1f"
      />
      <path
        d="M262 80C300 80 326 108 330 146C296 160 246 140 240 104Q242 84 262 80Z"
        fill="#e07a4f"
      />
      <path
        d="M300 92C318 104 328 124 330 146C316 152 300 152 286 148Q310 130 300 92Z"
        fill="#96504e"
      />
      <path
        d="M118 118H122M150 88H154M104 196H108M142 250H146M308 226H312M286 262H290"
        stroke="#f1f2ff"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
  /** A heap of gold in a cave mouth. */
  dragon: (
    <>
      <path d="M30 350Q30 190 90 110Q150 44 224 46Q312 50 352 136Q392 220 390 350Z" fill={BACK} />
      <path
        d="M66 350Q70 220 114 146Q160 86 220 86Q290 90 324 164Q352 230 354 350Z"
        fill="#16060f"
      />
      <path
        d="M22 350Q56 268 110 262Q150 214 206 226Q270 208 304 256Q372 268 398 350Z"
        fill="#a87a22"
      />
      <path
        d="M22 350Q50 278 104 270Q146 228 200 236Q250 226 280 262Q300 300 296 350Z"
        fill="#f2c94c"
      />
      <path
        d="M70 312H92M116 288H138M160 262H182M320 306H342M236 254H256"
        stroke="#ffe79a"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </>
  ),
  /** An arcade cabinet, high score showing. */
  robot: (
    <>
      <path d="M78 52H338L352 350H66Z" fill={BACK} />
      <path d="M96 66H322L330 116H88Z" fill="#ff4f8b" />
      <path
        d="M120 80V104M144 80V104M168 80V104M192 80V104M216 80V104M240 80V104M264 80V104M288 80V104"
        stroke="#a32c62"
        strokeWidth="8"
      />
      <path d="M90 130H328L334 268H84Z" fill="#0c1720" />
      <path
        d="M104 146H128V158H104ZM140 146H152V158H140ZM290 146H314V158H290ZM104 170H116V182H104ZM302 170H314V182H302ZM104 240H140V252H104ZM280 240H314V252H280Z"
        fill="#7df3ff"
        opacity="0.55"
      />
      <path d="M72 282H346L350 312H68Z" fill={BACK_DARK} />
    </>
  ),
  /** A cabin window with snow piled on the sill. */
  yeti: (
    <>
      <path d="M66 54L352 50L358 322L62 326Z" fill={WOOD_DARK} />
      <path d="M84 72L334 68L338 302L82 306Z" fill="#86b6d6" />
      <path d="M84 250Q140 206 204 240Q270 204 338 246V302L82 306Z" fill="#dcedf7" />
      <path d="M240 236L262 176L286 238ZM246 210L262 148L280 208Z" fill="#3f7467" />
      <path d="M210 70V304M84 178L336 174" stroke={WOOD_DARK} strokeWidth="13" />
      <path d="M54 318Q90 294 130 308Q190 290 240 308Q310 290 366 316L368 336H50Z" fill="#f3faff" />
    </>
  ),
  /** Shelves of honey. */
  bee: (
    <>
      <path d="M40 176L380 170V188L40 194ZM40 316L380 312V330L40 334Z" fill={WOOD_LIGHT} />
      <path d="M40 188L380 182V188L40 194ZM40 328L380 324V330L40 334Z" fill={WOOD_DARK} />
      {[
        [58, 108, 66],
        [136, 98, 72],
        [300, 100, 70],
        [54, 244, 70],
        [308, 238, 72],
      ].map(([x, y, h]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path
            d={`M0 14Q0 6 8 6H50Q58 6 58 14V${h! - 6}Q58 ${h} 50 ${h}H8Q0 ${h} 0 ${h! - 6}Z`}
            fill="#e39a24"
          />
          <path d={`M42 6H50Q58 6 58 14V${h! - 6}Q58 ${h} 50 ${h}H34Q44 40 42 6Z`} fill="#a8641c" />
          <path d="M4 -6H54V8H4Z" fill="#c4473d" />
          <path d="M9 20V38" stroke="#ffd98a" strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  /** A chest that has been down there a while. */
  octopus: (
    <>
      <path
        d="M50 350Q40 270 62 220Q76 190 70 150Q88 176 84 214Q100 180 116 168Q108 210 96 240Q92 300 104 350Z"
        fill="#2f8f6a"
      />
      <path
        d="M392 350Q400 290 380 246Q366 212 376 172Q352 204 356 242Q340 300 344 350Z"
        fill="#1f6b5d"
      />
      <path d="M92 208Q96 132 172 132H262Q334 134 336 208Z" fill={WOOD} />
      <path d="M262 132Q334 134 336 208H292Q298 160 262 132Z" fill={WOOD_DARK} />
      <path d="M86 222H342V350H86Z" fill={WOOD} />
      <path d="M296 222H342V350H296Z" fill={WOOD_DARK} />
      <path d="M86 206H342V228H86Z" fill="#c9a03a" />
      <path
        d="M130 134V206M130 228V350M290 138V206M290 228V350"
        stroke="#c9a03a"
        strokeWidth="13"
      />
      <path
        d="M50 96A9 9 0 1 1 49.9 96ZM366 120A7 7 0 1 1 365.9 120ZM346 76A12 12 0 1 1 345.9 76Z"
        fill="none"
        stroke="#8fd6d6"
        strokeWidth="3.4"
      />
    </>
  ),
};

/** What just happened, on the floor beside them. */
const CAUSES: Partial<Record<Trigger, ReactNode>> = {
  scandalized: (
    <>
      <SceneJar jar="groceries" x={46} y={372} scale={0.58} kinds={['25']} fill={0.04} />
      <SceneJar jar="cats" x={376} y={372} scale={0.62} kinds={['500', '100', '25']} fill={1}>
        <Chip kind="500" x={54} y={34} rot={-12} />
        <Chip kind="100" x={88} y={33} rot={12} />
        <Chip kind="500" x={70} y={24} rot={5} />
      </SceneJar>
    </>
  ),
  proud: <SceneJar jar="debt" x={374} y={372} scale={0.68} kinds={['100', '500', '1k']} fill={1} />,
  facepalm: (
    <SceneJar jar="fun" x={374} y={372} scale={0.68} kinds={['500', '25', '1k']} fill={1}>
      <Chip kind="25" x={54} y={34} rot={-12} />
      <Chip kind="1k" x={88} y={33} rot={12} />
      <Chip kind="500" x={70} y={24} rot={5} />
      <Chip kind="25" x={12} y={184} rot={-14} />
    </SceneJar>
  ),
  nudge: (
    <>
      <Chip kind="100" x={36} y={368} />
      <Chip kind="500" x={42} y={359} rot={8} />
      <Chip kind="25" x={370} y={366} rot={-6} />
      <Chip kind="1k" x={398} y={372} />
    </>
  ),
  victory: (
    <>
      <SceneJar jar="savings" x={44} y={372} scale={0.56} kinds={['1k', '100']} fill={1} />
      <path
        d="M316 370Q330 356 368 358Q410 358 414 370Q410 384 364 383Q322 382 316 370Z"
        fill="var(--shelf)"
      />
      <text
        x="365"
        y="375"
        textAnchor="middle"
        fontSize="15"
        fontWeight="800"
        fill="var(--gold-soft)"
      >
        $0.00
      </text>
    </>
  ),
};

/** The chosen character on its own small set, next to the reason for the face. */
export function Stage({ theme, moment }: { theme: Theme; moment: Trigger }) {
  return (
    <svg className="stage" viewBox="0 0 420 392" aria-hidden="true">
      <g key={theme.id} className="stage-set">
        {SETS[theme.id]}
        <path d="M12 350H408L418 392H2Z" fill="var(--felt-deep)" />
        <ellipse cx="212" cy="366" rx="112" ry="13" fill="var(--shelf)" />
      </g>
      <g key={`${theme.id}-in`} className="stage-actor">
        <Character shapes={theme.shapes(TRIGGERS[moment].mood)} x={210} y={368} size={258} />
      </g>
      <g key={moment} className="stage-cause">
        {CAUSES[moment]}
      </g>
    </svg>
  );
}
