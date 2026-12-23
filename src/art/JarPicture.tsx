import type { ReactNode } from 'react';
import type { JarId } from '../logic/config';

/*
 * What sets each jar apart besides its color: a small picture on a paper label, and one detail on
 * the glass. Three colors at most, the same in every theme. The jar's name is always real text
 * nearby, so all of this is decorative.
 */
const INK = '#2c3a36';

/** Each picture fits a 32 x 32 box centered on 0, 0. */
const PICTURES: Record<JarId, ReactNode> = {
  housing: (
    <>
      <path d="M-10 -1L-11 14L11 13L9 -2Z" fill="#e8a54b" />
      <path d="M4 -1L5 13.4L11 13L9 -2Z" fill="#b97a3f" />
      <path d="M-15 1L-2 -14L4 -12.6L3.6 -16L8 -15L8.4 -8L14 -1Z" fill="#c4473d" />
      <path d="M-5 14V5Q-2 1.6 1 5V13.7Z" fill={INK} />
    </>
  ),
  groceries: (
    <>
      <path d="M-1 -6Q-8 -14 -4 -15Q0 -14 1 -8Q2 -17 6 -15Q8 -12 3 -6Z" fill="#5a9a48" />
      <path d="M-8 -5Q0 -10 8 -5Q9 -1 5 0Q8 2 4 5Q3 11 0 15Q-7 8 -8 -5Z" fill="#ee8434" />
      <path d="M-6 0H-1M-4 6H0" stroke="#a94f2a" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  cars: (
    <>
      <path d="M-15 8V0L-9 -2L-4 -10H7L13 -1L15 1V8Z" fill="#3d86c6" />
      <path d="M-6 -2L-3 -7.6H1V-2ZM3.4 -2V-7.6H6L9.6 -2Z" fill="#fbf6e8" />
      <path d="M-14 3Q-11 5 -10 2" stroke={INK} strokeWidth="1.6" fill="none" />
      <circle cx="-8" cy="8.4" r="4.2" fill={INK} />
      <circle cx="8.4" cy="8.4" r="4.2" fill={INK} />
    </>
  ),
  bills: (
    <>
      <path d="M-15 -9L14 -11L15 10L-14 12Z" fill="#a874b8" />
      <path d="M-15 -9L0.6 2L14 -11Z" fill="#7d4f92" />
      <path d="M-9 4.6L4 3.8L4.4 9L-8.6 9.8Z" fill="#fbf6e8" />
      <path d="M-7 7L1.6 6.5" stroke={INK} strokeWidth="1.5" />
    </>
  ),
  debt: (
    <g transform="rotate(38)">
      <path d="M-2.4 -6H2.6L3.6 17H-3Z" fill="#c98a45" />
      <path d="M-12 -13L8 -14Q14 -12 14 -5L-12 -4Z" fill="#59656e" />
      <path d="M-12 -13L-7.6 -13.2V-4.2L-12 -4Z" fill={INK} />
    </g>
  ),
  savings: (
    <>
      <path d="M-9 -2Q-9 9 1 15Q10 9 10 -3Z" fill="#c98a45" />
      <path d="M4 -2Q6 8 1 15Q10 9 10 -3Z" fill="#99602f" />
      <path
        d="M-12 -2Q-12 -11 -1 -12L-2 -16L2 -16.4L2.4 -12Q12 -11 12 -3Q0 1 -12 -2Z"
        fill="#6b4329"
      />
    </>
  ),
  fun: (
    <>
      <path d="M-11 13L1 -12L11 11Q0 16 -11 13Z" fill="#d8437c" />
      <path d="M-6.6 4L-3.4 -3L6 0L8.4 6Z" fill="#ffd54f" />
      <circle cx="1" cy="-13" r="3.6" fill="#ffd54f" />
      <circle cx="0" cy="10" r="1.9" fill="#fbf6e8" />
    </>
  ),
  cats: (
    <g fill="#5b4a44">
      <path d="M0 0C6 0 11 6 9 11C7 14 3 11 0 11C-3 11 -7 14.6 -9 11C-11 6 -6 0 0 0Z" />
      <ellipse cx="-10" cy="-2" rx="3" ry="4.2" transform="rotate(-24 -10 -2)" />
      <ellipse cx="-4" cy="-8" rx="3.2" ry="4.6" />
      <ellipse cx="4.4" cy="-8.4" rx="3.2" ry="4.6" />
      <ellipse cx="10.4" cy="-2" rx="3" ry="4.2" transform="rotate(24 10.4 -2)" />
    </g>
  ),
};

/** Peeking out from behind the glass. */
const BEHIND: Partial<Record<JarId, ReactNode>> = {
  cats: (
    <path
      d="M116 178C138 176 136 146 126 138C120 132 128 124 134 128"
      fill="none"
      stroke="#8c7368"
      strokeWidth="8"
      strokeLinecap="round"
    />
  ),
};

/** On the glass, in the jar drawing's units. */
const DETAILS: Record<JarId, ReactNode> = {
  housing: (
    <>
      <path d="M40 48Q70 60 100 48" fill="none" stroke="#c9a56a" strokeWidth="2.4" />
      <path
        d="M96 52V60M96 74V84M96 78H101M96 83H100"
        fill="none"
        stroke="#e0ac3a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="96" cy="67" r="6" fill="none" stroke="#e0ac3a" strokeWidth="3.4" />
    </>
  ),
  groceries: (
    <>
      <path
        d="M36 47H104L110 58L100 55L92 61L82 56L70 62L58 56L48 61L40 55L30 58Z"
        fill="#fbf6e8"
      />
      <path
        d="M44 47L42 57M56 47L55 58M68 47V60M80 47L81 57M92 47L95 58M35 51.6H105"
        stroke="#c4473d"
        strokeWidth="3.4"
        opacity="0.75"
      />
    </>
  ),
  cars: (
    <g fill="none" stroke="#1c2b30" strokeWidth="1.8" strokeLinecap="round" opacity="0.62">
      <path d="M90 88Q90 74 98 74Q106 74 106 88Q106 98 100 100" />
      <path d="M94 92Q92 79 98 79Q102.6 79 102 90" />
      <path d="M98 95Q99 90 98 84" />
    </g>
  ),
  bills: (
    <path
      d="M90 26V46Q90 51 94.6 51Q99 51 99 46V24Q99 18 93 18Q87 18 87 24V42"
      fill="none"
      stroke="#b9c4c8"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  ),
  debt: (
    <>
      <path
        d="M122 82L108 88L112 96L98 102L101 110M108 88L100 82M112 96L120 104"
        fill="none"
        stroke="#fffdf5"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M95 78L118 93L113 101L90 86Z" fill="#e8d9a8" opacity="0.92" />
    </>
  ),
  savings: (
    <>
      <path
        d="M94 54V48Q94 42 99.6 42Q105 42 105 48V54"
        fill="none"
        stroke="#aeb9bd"
        strokeWidth="3"
      />
      <path d="M90 53H109V67Q99 70 90 67Z" fill="#e0ac3a" />
      <path d="M103 53H109V67L103 68.6Z" fill="#b28126" />
      <circle cx="98.6" cy="60" r="2" fill={INK} />
    </>
  ),
  fun: (
    <>
      <path d="M27 92L33 90L34 95L28 97Z" fill="#4fc3f7" />
      <path d="M104 78L110 81L107 86L102 83Z" fill="#ffd54f" />
      <path d="M108 148L113 145L115 150L110 153Z" fill="#aed581" />
      <path d="M30 156L34 152L38 156L34 160Z" fill="#ffd54f" />
      <path d="M92 66L98 65L98 70L93 71Z" fill="#6b4de6" />
      <path d="M38 72L43 74L41 79L36 77Z" fill="#ef5350" />
    </>
  ),
  cats: (
    <path
      d="M96 104L103 122M102 101L110 121M109 102L115 117"
      fill="none"
      stroke="#fffdf5"
      strokeWidth="2.2"
      strokeLinecap="round"
      opacity="0.85"
    />
  ),
};
const TILT: Record<JarId, number> = {
  housing: -4,
  groceries: 3,
  cars: -2,
  bills: 4,
  debt: -5,
  savings: 1,
  fun: 6,
  cats: -3,
};

export const JarBehind = ({ jar }: { jar: JarId }) => BEHIND[jar] ?? null;

/** The label and detail, drawn over the glass. */
export function JarFront({ jar }: { jar: JarId }) {
  return (
    <>
      {DETAILS[jar]}
      <g transform={`translate(68 134) rotate(${TILT[jar]})`}>
        <path d="M-23 -20L22 -21L24 20L-6 21.6L-24 20Z" fill="#d9cba6" />
        <path d="M-24 -21.6L21 -22.6L22.6 18L-7 19.6L-25 18Z" fill="#f7efdb" />
        <g transform="translate(-1 -1.6) scale(1.06)">{PICTURES[jar]}</g>
      </g>
    </>
  );
}

/** The picture alone, for lists. */
export function JarPicture({ jar, size = 32 }: { jar: JarId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-17 -17 34 34" aria-hidden="true">
      {PICTURES[jar]}
    </svg>
  );
}
