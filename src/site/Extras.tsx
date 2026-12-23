import { PUSHING } from '../art/goblinDrawing';
import { Character } from '../components/Goblin';
import { Chip } from './art';

/** The goblin shutting a pay slip in a drawer, for the privacy section. */
export const Drawer = () => (
  <svg viewBox="0 0 300 250" aria-hidden="true">
    <ellipse cx="160" cy="236" rx="140" ry="10" fill="#cdbf98" />
    <path d="M14 34L134 30L138 236L16 238Z" fill="#8a5a34" />
    <path d="M110 31L134 30L138 236L112 237Z" fill="#5c3827" />
    <path d="M6 24L142 19L144 36L6 41Z" fill="#b07a48" />
    <path d="M26 54L122 51L123 98L27 101ZM27 176L124 174L125 222L28 224Z" fill="#a56d3e" />
    <path d="M64 76H86M65 200H88" stroke="#e0ac3a" strokeWidth="6" strokeLinecap="round" />
    {/* The open drawer, with a corner of the slip still out */}
    <path d="M27 112L124 110V164L28 166Z" fill="#331d16" />
    <path d="M60 128L70 90L132 98L126 134Z" fill="#fffdf5" />
    <path
      d="M76 100L122 106M74 110L100 113"
      stroke="#b9ad8b"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path d="M18 122L150 119L152 170L20 174Z" fill="#b07a48" />
    <path d="M124 119.6L150 119L152 170L126 171Z" fill="#7a4a30" />
    <path
      d="M62 140V136Q62 130 68 130Q74 130 74 136V140"
      fill="none"
      stroke="#dfe6e4"
      strokeWidth="4"
    />
    <path d="M57 140H79V157Q68 160 57 157Z" fill="#e0ac3a" />
    <Character shapes={PUSHING} x={222} y={236} size={176} />
  </svg>
);

/** Asleep on the last question. */
export const Cat = () => (
  <svg viewBox="0 0 120 56" aria-hidden="true">
    <ellipse cx="58" cy="52" rx="50" ry="4" fill="var(--shelf)" />
    <path d="M14 48Q8 26 34 18Q60 8 84 20Q106 30 104 50Q60 54 14 48Z" fill="#a78478" />
    <path d="M80 18Q106 30 104 50Q90 52 72 52Q94 40 80 18Z" fill="#7d5d53" />
    <path d="M10 26L14 14L23 22Q30 20 36 22L45 15L47 28Q50 44 30 47Q10 46 10 26Z" fill="#b8968a" />
    <path
      d="M16 32Q20 36 24 32M33 32Q37 36 41 32"
      fill="none"
      stroke="#2c3a36"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path d="M26.6 36H31L28.8 38.6Z" fill="#e58a96" />
    <path
      d="M102 44Q114 48 104 53Q80 56 58 51"
      fill="none"
      stroke="#7d5d53"
      strokeWidth="7"
      strokeLinecap="round"
    />
    <path
      d="M46 20Q58 14 68 16"
      fill="none"
      stroke="#d0b2a6"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

/** The cat again, on the back of the couch, with its tail hanging over. */
export const Tail = () => (
  <svg viewBox="0 0 150 150" aria-hidden="true">
    <path
      d="M118 56Q134 74 124 98Q114 122 132 132Q146 134 144 122"
      fill="none"
      stroke="#7d5d53"
      strokeWidth="11"
      strokeLinecap="round"
    />
    <path d="M14 62Q12 34 44 28Q80 16 108 32Q128 44 124 64Q70 68 14 62Z" fill="#a78478" />
    <path d="M102 29Q128 42 124 64Q108 66 88 66Q114 52 102 29Z" fill="#7d5d53" />
    <path d="M6 30L10 14L22 24Q30 21 38 24L49 14L52 32Q56 54 30 56Q6 54 6 30Z" fill="#b8968a" />
    <path d="M13 36Q18 31 23 36Q18 41 13 36ZM34 36Q39 31 44 36Q39 41 34 36Z" fill="#2c3a36" />
    <path d="M26 43H32L29 46Z" fill="#e58a96" />
    <path
      d="M56 30Q72 23 86 26"
      fill="none"
      stroke="#d0b2a6"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path d="M28 60Q26 76 34 78Q42 76 40 61Z" fill="#b8968a" />
  </svg>
);

/** A receipt curling out of the envelope. */
export const Receipt = () => (
  <svg viewBox="0 0 90 100" aria-hidden="true">
    <path d="M14 0H74L72 66Q70 92 48 92Q30 90 34 76Q38 68 48 74Q30 100 16 72Z" fill="#fffdf5" />
    <path d="M62 0H74L72 66Q70 92 48 92Q62 80 62 56Z" fill="#d9cfb2" />
    <path
      d="M24 14H54M24 26H48M24 38H56M24 50H44"
      stroke="#b9ad8b"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

/** Things left on the card table. */
export const Props = () => (
  <svg className="demo-props" viewBox="0 0 190 96" aria-hidden="true">
    <path d="M14 26L58 14L70 74L44 78L38 84L24 82Z" fill="#d8ccab" />
    <path d="M14 26L58 14L64 44L40 52L30 40Z" fill="#fbf4e0" />
    <path
      d="M24 34L46 28M30 58L56 52M32 68L48 64"
      stroke="#a99d7c"
      strokeWidth="3.4"
      strokeLinecap="round"
    />
    <path d="M92 66L160 40L164 50L97 76Z" fill="#f2b73d" />
    <path d="M95 71L162 45L164 50L97 76Z" fill="#b9782c" />
    <path d="M160 40L174 35Q180 38 178 45L164 50Z" fill="#e58a96" />
    <path d="M92 66L97 76L82 78Z" fill="#e9d5ad" />
    <path d="M86.6 72.6L88.6 77L82 78Z" fill="#2c3a36" />
  </svg>
);

/** The one that got away: rolled off the table and onto the paper. */
export const StrayChip = () => (
  <svg viewBox="-24 -24 48 48" aria-hidden="true">
    <Chip kind="500" x={0} y={0} rot={-28} scale={1.2} />
  </svg>
);
