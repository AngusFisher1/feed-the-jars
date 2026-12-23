import { useEffect, useState } from 'react';
import { goblinShapes } from '../art/goblinShapes';
import type { GoblinMood } from '../art/goblinShapes';
import { Character } from '../components/Goblin';
import { yetiShapes } from '../themes/yeti/shapes';
import { SceneJar } from './art';
import { GUESSED } from './Guess';

/** How the peeking yeti takes it: none right, one right, both right. */
const REACTION: GoblinMood[] = ['scandalized', 'smug', 'cheering'];

/** Two players, one phone. The goblin guards two jars; the yeti would love a look. */
export function Couch() {
  const [found, setFound] = useState<number | null>(null);
  useEffect(() => {
    const on = (e: Event) => setFound((e as CustomEvent<number | null>).detail);
    window.addEventListener(GUESSED, on);
    return () => window.removeEventListener(GUESSED, on);
  }, []);
  const goblin = found === null ? 'suspicious' : found === 2 ? 'impressed' : 'smug';
  return (
    <svg className="couch" viewBox="0 0 560 250" aria-hidden="true">
      <ellipse cx="280" cy="268" rx="276" ry="12" fill="#35207d" />
      <path d="M44 246H78L70 268H54ZM482 246H516L506 268H490Z" fill="#6d4022" />
      {/* Couch: back, seat, arms */}
      <path d="M40 250V92Q40 34 104 36Q270 26 452 36Q520 34 520 92V250Z" fill="#c8552f" />
      <path d="M452 36Q520 34 520 92V250H470Q486 120 452 36Z" fill="#96402f" />
      <path
        d="M64 86Q66 56 100 55"
        fill="none"
        stroke="#ea8558"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M284 40Q278 120 284 190"
        fill="none"
        stroke="#96402f"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <SceneJar jar="savings" x={100} y={196} scale={0.5} kinds={['500', '100']} fill={0.66} />
      <SceneJar jar="cats" x={156} y={198} scale={0.46} kinds={['500', '25']} fill={0.9} />
      <Character shapes={goblinShapes(goblin)} x={222} y={206} size={158} />
      <Character
        shapes={yetiShapes(found === null ? 'suspicious' : REACTION[found]!)}
        x={384}
        y={212}
        size={172}
        flip
      />
      {/* A cushion between the jars and the yeti */}
      <path
        d="M66 176Q60 154 82 156Q130 164 178 154Q198 152 192 176Q188 202 194 222Q194 240 176 236Q130 230 84 238Q64 240 66 222Q72 200 66 176Z"
        fill="#e9b44c"
      />
      <path
        d="M178 154Q198 152 192 176Q188 202 194 222Q194 240 176 236Q164 234 152 233Q180 200 178 154Z"
        fill="#b98236"
      />
      <path
        d="M84 172Q92 168 106 171"
        fill="none"
        stroke="#ffe08a"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M126 190L136 200M136 190L126 200"
        stroke="#b98236"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M20 250V206Q18 184 38 184Q62 182 62 208V250Z" fill="#dc6b40" />
      <path d="M46 185Q62 188 62 208V250H46Z" fill="#a94a30" />
      <path d="M498 250V208Q498 182 522 184Q542 184 540 206V250Z" fill="#b34f31" />
      <path d="M524 184Q542 184 540 206V250H522Z" fill="#82362c" />
      <path d="M58 226Q280 214 502 226V250H58Z" fill="#dc6b40" />
      <path d="M400 221Q460 222 502 226V250H420Z" fill="#a94a30" />
      {/* The phone they're sharing */}
      <g transform="translate(300 206) rotate(-9)">
        <path
          d="M-19 -35Q-19 -40 -14 -40H15Q20 -40 20 -35V30Q20 35 15 35H-14Q-19 35 -19 30Z"
          fill="#15241f"
        />
        <path d="M-15 -34H16V29H-15Z" fill="#1d6a50" />
        <path d="M-10 -28H11" stroke="#f2c94c" strokeWidth="5" strokeLinecap="round" />
        {[-9, 1, 11].map((x) => (
          <path
            key={x}
            d={`M${x - 3.4} -12V2H${x + 3.4}V-12M${x - 3.4} 8V22H${x + 3.4}V8`}
            fill="none"
            stroke="#f6f1e3"
            strokeWidth="1.8"
          />
        ))}
      </g>
    </svg>
  );
}
