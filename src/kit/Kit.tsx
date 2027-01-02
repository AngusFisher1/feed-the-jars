import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { GOBLIN_MOODS, MOOD_TITLES } from '../art/goblinShapes';
import type { GoblinMood } from '../art/goblinShapes';
import { shareCardModel } from '../art/shareCard';
import { BADGES } from '../logic/badges';
import type { EarnedBadges } from '../logic/badges';
import { CHIPS, JARS, chipDef } from '../logic/config';
import type { JarId } from '../logic/config';
import { layOut, pileUp } from '../logic/pile';
import type { JarStage } from '../logic/progress';
import { toTenths } from '../logic/share';
import { streakState } from '../logic/streaks';
import {
  chipColor,
  color,
  duration,
  goblinColor,
  jarColor,
  radius,
  shadow,
} from '../styles/tokens';
import { ResultsCard, VictoryStage } from '../components/Celebration';
import { ChipView, MiniChip } from '../components/Chip';
import type { ChipState } from '../components/Chip';
import { Bubble, Goblin } from '../components/Goblin';
import { JarGlass } from '../components/Jar';
import { Medal } from '../components/Medal';
import { Meter } from '../components/Meter';
import { ShareCardCanvas } from '../components/ShareCard';
import { PaydayTrack, StreakStack, StreakSummary } from '../components/Streaks';
import { TrophyCase } from '../components/TrophyCase';
import './kit.css';

/*
 * Dev-only gallery at /kit: every component in every state, laid out like the
 * design exports (rows 01 to 12) for side-by-side comparison. Sample numbers only.
 */

const noop = () => {};
const SAMPLE_TOTAL = 980_000; // $9,800.00, the app's sample pool
const SAMPLE_SPLIT = toTenths(
  {
    housing: 300,
    groceries: 90,
    cars: 80,
    bills: 110,
    debt: 100,
    savings: 140,
    fun: 120,
    cats: 60,
  },
  1000,
);

function Row({
  n,
  title,
  pills = [],
  lede,
  children,
}: {
  n: string;
  title: string;
  pills?: string[];
  lede?: string;
  children: ReactNode;
}) {
  return (
    <section className="kit-row" id={`row-${n}`} aria-labelledby={`kit-${n}`}>
      <div className="kit-row-head">
        <span className="kit-num">{n}</span>
        <h2 id={`kit-${n}`} className="kit-h1">
          {title}
        </h2>
        {pills.map((p) => (
          <span key={p} className="kit-pill">
            {p}
          </span>
        ))}
      </div>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </section>
  );
}

function Panel({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`kit-panel${className ? ` ${className}` : ''}`}>
      <div className="eyebrow">{label}</div>
      {children}
    </div>
  );
}

function Caption({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <div className="kit-cap-title">{title}</div>
      {children && <div className="kit-cap">{children}</div>}
    </>
  );
}

/* ---------- 01 Chips ---------- */

const CHIP_STATES: [ChipState, string, string][] = [
  ['idle', 'Idle', 'Rests on the felt, its shadow right under it.'],
  ['hover', 'Hover lift', '-6px, -6deg, 120ms ease-out.'],
  ['grabbed', 'Grabbed', 'Lifts 16px, scale 1.12, -10deg, 90ms. Its shadow shrinks.'],
  ['dropping', 'Dropping', 'Scale 0.92, 2 ghost trails, 220ms ease-in.'],
  ['landed', 'Landed bounce', 'Squash 1.15 x 0.85, burst, 180ms, 8% overshoot.'],
];

function ChipsRow() {
  return (
    <Row
      n="01"
      title="Chips"
      pills={['Principle 1 · Juicy feedback']}
      lede="Immediate, physical-feeling reinforcement: every grab and drop answers back within 100ms."
    >
      <div className="kit-flex">
        <Panel label="States · $500 chip, 96px" className="kit-w860">
          <div className="kit-grid kit-cols-5">
            {CHIP_STATES.map(([state, title, cap]) => (
              <div key={state} className="kit-cell">
                <div className="kit-chip-stage">
                  <ChipView def={chipDef('500')} state={state} size={96} />
                </div>
                <Caption title={title}>{cap}</Caption>
              </div>
            ))}
          </div>
        </Panel>
        <Panel label="Set · 64px" className="kit-grow">
          <div className="kit-wrap">
            {CHIPS.map((c) => (
              <div key={c.kind} className="kit-swatch">
                <ChipView def={c} size={64} />
                <span className="kit-cap">{chipColor[c.kind]}</span>
              </div>
            ))}
          </div>
          <div className="kit-wrap">
            <div className="kit-swatch">
              <ChipView def={chipDef('1k')} state="disabled" size={64} />
              <span className="kit-cap">Disabled</span>
            </div>
            <div className="kit-swatch">
              <ChipView def={chipDef('100')} state="selected" size={64} />
              <span className="kit-cap">Selected (tap)</span>
            </div>
            <div className="kit-swatch">
              <div className="kit-mini-pair">
                <MiniChip def={chipDef('25')} />
                <MiniChip def={chipDef('25')} mirror />
              </div>
              <span className="kit-cap">
                In a couples jar
                <br />
                own · mirrored
              </span>
            </div>
          </div>
        </Panel>
      </div>
    </Row>
  );
}

/* ---------- 02 Jars ---------- */

const COIN_KINDS = ['1k', '500', '100', '25', '100', '500', '1k', '100'] as const;
/** Sample chips that fill a jar to a share of a $1,000 target. */
const coins = (share: number) =>
  Array.from({ length: Math.round(share * 20) }, (_, id) => ({
    id,
    value: 5_000,
    kind: COIN_KINDS[id % COIN_KINDS.length]!,
  }));
const coinPile = (share: number) => pileUp(coins(share), 100_000, share > 1.25).pieces;

const JAR_STATES: {
  title: string;
  desc: string;
  stage: JarStage;
  n: number;
  glow?: boolean;
  receiving?: boolean;
}[] = [
  {
    title: 'Empty',
    desc: 'Quiet glass, with only the label and its trinket.',
    stage: 'empty',
    n: 0,
  },
  {
    title: 'Hover glow',
    desc: 'Cream rim + gold halo while a chip is over it.',
    stage: 'empty',
    n: 0,
    glow: true,
  },
  {
    title: 'Receiving',
    desc: 'Chip falls in; jar dips 2px on impact.',
    stage: 'started',
    n: 0.15,
    receiving: true,
  },
  {
    title: '25% full',
    desc: 'Stage art swaps at each quarter of the soft target.',
    stage: 'q1',
    n: 0.25,
  },
  { title: '50% full', desc: 'Halfway. Goblin may glance over.', stage: 'q2', n: 0.5 },
  { title: '75% full', desc: 'Rim warms toward the lid color.', stage: 'q3', n: 0.75 },
  { title: '100% full', desc: 'Rim takes the lid color, one shine pass.', stage: 'full', n: 1 },
  {
    title: 'Overflowing',
    desc: 'Chips tip over the rim. Funny, not a penalty.',
    stage: 'overflow',
    n: 1.3,
  },
];

function JarsRow() {
  const savings = JARS.find((j) => j.id === 'savings')!;
  return (
    <Row
      n="02"
      title="Jars"
      pills={['Principle 1 · Juicy feedback']}
      lede="The jar is the reward surface. Shown with the Savings lid; every jar uses the same states."
    >
      <Panel label="States · body 130 x 200, lid 70%">
        <div className="kit-grid kit-cols-8">
          {JAR_STATES.map((s) => (
            <div key={s.title} className="kit-cell kit-center">
              <div className="kit-jar">
                <JarGlass
                  jar={savings}
                  stage={s.stage}
                  pieces={coinPile(s.n)}
                  glow={s.glow}
                  receiving={s.receiving}
                />
              </div>
              <Caption title={s.title}>{s.desc}</Caption>
            </div>
          ))}
        </div>
      </Panel>
      <Panel label="Every lid, budget finished">
        <div className="kit-grid kit-cols-8">
          {JARS.map((j) => (
            <div key={j.id} className="kit-cell kit-center">
              <div className="kit-jar">
                <JarGlass jar={j} stage="q3" pieces={coinPile(0.75)} closed />
              </div>
              <Caption title={j.name}>aim {j.target}%</Caption>
            </div>
          ))}
        </div>
      </Panel>
    </Row>
  );
}

/* ---------- 03 Meter + nudge ---------- */

const METER_STAGES: [string, number, string][] = [
  ['10% · Head start', 0, 'The bar never starts empty.'],
  ['40%', Math.ceil((SAMPLE_TOTAL * 30) / 90), 'Steady progress. Plain cream bar.'],
  ['70%', Math.ceil((SAMPLE_TOTAL * 60) / 90), 'Bar thickens and warms toward gold.'],
  ['90%', Math.ceil((SAMPLE_TOTAL * 80) / 90), 'Number grows, label appears.'],
  ['99.9%', SAMPLE_TOTAL - 1_821, 'Rest chip pulses gold, 3 times max.'],
  ['100%', SAMPLE_TOTAL, 'Hands off to the celebration.'],
];

function MeterRow() {
  return (
    <Row
      n="03"
      title="Meter + nudge"
      pills={['Principle 2 · Goal gradient + endowed progress', 'Principle 3 · Zeigarnik effect']}
      lede="People speed up as a goal gets close and stay motivated with a head start. Loose dollars get a gentle, funny itch."
    >
      <div className="kit-flex">
        <Panel label="Unemployed dollars meter · 6 stages" className="kit-w880">
          <div className="kit-grid kit-cols-3">
            {METER_STAGES.map(([label, allocated, cap]) => (
              <div key={label} className="kit-card" data-glow={allocated >= SAMPLE_TOTAL - 1_821}>
                <div className="kit-cap-title kit-upper">{label}</div>
                <Meter allocated={allocated} total={SAMPLE_TOTAL} label="" />
                <div className="kit-cap">{cap}</div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel label="Still-unemployed nudge" className="kit-grow">
          <Meter allocated={SAMPLE_TOTAL - 34_200} total={SAMPLE_TOTAL} nudging label="" />
          <div className="kit-loiter">
            <ChipView def={chipDef('100')} size={56} />
            <ChipView def={chipDef('100')} size={56} />
            <ChipView def={chipDef('rest')} size={56} pulse />
            <span className="kit-tag">needs a job</span>
          </div>
          <div className="kit-goblin-row">
            <Goblin mood="suspicious" size={72} />
            <Bubble variant="whisper">
              psst. three chips are just loitering. Rent-free. Unlike you.
            </Bubble>
          </div>
          <div className="kit-cap">
            Shows after 20s idle with loose dollars. One 400ms wiggle, then still. Never mid-drag,
            never more than once a minute.
          </div>
        </Panel>
      </div>
    </Row>
  );
}

/* ---------- 04 Goblin expressions ---------- */

const TRIGGER_TEXT: Record<GoblinMood, string> = {
  neutral: 'Default, mid-game',
  hungry: 'Nothing assigned yet',
  suspicious: 'Idle with loose dollars',
  impressed: 'Savings hits 20%',
  scandalized: 'Cat tax beats groceries',
  smug: 'You took its advice',
  proud: 'Debt smash jar filled',
  tears: 'Every dollar has a job',
  asleep: '45s with no input',
  cheering: 'A jar reaches 100%',
  facepalm: 'Fun money over 30%',
  victory: 'Cents Perfect finish',
};

function GoblinRow() {
  return (
    <Row
      n="04"
      title="Goblin expressions"
      pills={['Principle 4 · Variable reward']}
      lede="Every face maps to a real budget event, so the surprise always teaches something."
    >
      <Panel label="12 moods · Goblin component, prop mood">
        <div className="kit-grid kit-cols-6">
          {GOBLIN_MOODS.map((m) => (
            <div key={m} className="kit-card kit-center">
              <Goblin mood={m} size={104} />
              <Caption title={MOOD_TITLES[m]}>{TRIGGER_TEXT[m]}</Caption>
            </div>
          ))}
        </div>
      </Panel>
      <Panel label="Speech bubbles">
        <div className="kit-grid kit-cols-4 kit-start">
          <div className="kit-cell">
            <Bubble variant="normal">$342.00 is still unemployed. Put it to work.</Bubble>
            <div className="kit-cap">
              <strong>Normal</strong> · everyday commentary
            </div>
          </div>
          <div className="kit-cell">
            <Bubble variant="shout">The cats out-ate you. Bold.</Bubble>
            <div className="kit-cap">
              <strong>Shout</strong> · big moments only
            </div>
          </div>
          <div className="kit-cell">
            <Bubble variant="whisper">psst. the gold chip grabs the leftovers.</Bubble>
            <div className="kit-cap">
              <strong>Whisper</strong> · hints and nudges
            </div>
          </div>
          <div className="kit-cell">
            <Bubble variant="thought">I wonder what a 20% savings rate tastes like.</Bubble>
            <div className="kit-cap">
              <strong>Thought</strong> · idle musings
            </div>
          </div>
        </div>
      </Panel>
    </Row>
  );
}

/* ---------- 05 Celebration ---------- */

function CelebrationRow() {
  const [run, setRun] = useState(0);
  return (
    <Row
      n="05"
      title="Celebration"
      pills={['Principle 5 · Peak-end rule']}
      lede="Finishing gets the biggest payoff in the game, then a calm, clear ending until next payday."
    >
      <button
        type="button"
        className="btn btn-quiet kit-replay"
        onClick={() => setRun((r) => r + 1)}
      >
        Replay timing
      </button>
      <div className="celebration-grid kit-celebration" key={run}>
        <VictoryStage confetti />
        <ResultsCard
          split={SAMPLE_SPLIT}
          poolName="Household"
          newBadges={['twentyClub', 'centsPerfect']}
          onWild={() => {}}
          onShare={noop}
          onDone={noop}
        />
      </div>
    </Row>
  );
}

/* ---------- 06 Badges ---------- */

function BadgesRow() {
  const [run, setRun] = useState(0);
  return (
    <Row
      n="06"
      title="Badges"
      pills={['Principle 6 · Competence and mastery']}
      lede="Every badge marks a real money skill. None reward spending more or playing longer."
    >
      <Panel label="12 badges · unlocked 84px with locked 52px twin">
        <button
          type="button"
          className="btn btn-quiet kit-replay"
          onClick={() => setRun((r) => r + 1)}
        >
          Play unlock (600ms drop + glint)
        </button>
        <div className="kit-grid kit-cols-6">
          {BADGES.map((b) => (
            <div key={b.id} className="kit-card">
              <div className="kit-medals">
                <Medal key={run} id={b.id} unlocking={run > 0} />
                <Medal id={b.id} size={52} variant="locked" />
              </div>
              <Caption title={b.title}>{b.rule}</Caption>
            </div>
          ))}
        </div>
      </Panel>
    </Row>
  );
}

/* ---------- 07 Trophy case ---------- */

const SAMPLE_EARNED: EarnedBadges = {
  firstJob: { firstDay: '2025-12-05', paydays: 1, lastPeriod: 4 },
  twentyClub: { firstDay: '2025-12-19', paydays: 1, lastPeriod: 5 },
  centsPerfect: { firstDay: '2025-11-21', paydays: 2, lastPeriod: 5 },
  paidYourselfFirst: { firstDay: '2025-12-19', paydays: 1, lastPeriod: 5 },
  steadyHands: { firstDay: '2025-11-07', paydays: 1, lastPeriod: 2 },
};

function TrophyRow() {
  return (
    <Row
      n="07"
      title="Trophy case"
      pills={['Principle 7 · Collection and completion']}
      lede="Locked slots say exactly what earns them, and the closest one is surfaced."
    >
      <TrophyCase
        earned={SAMPLE_EARNED}
        closest={{ id: 'rainyDay', progress: 0.62, paydaysLeft: 4 }}
      />
    </Row>
  );
}

/* ---------- 08 Share card ---------- */

function ShareRow() {
  const model = shareCardModel(SAMPLE_SPLIT);
  return (
    <Row
      n="08"
      title="Share card 1200 x 630"
      lede="Rendered client-side on a canvas. Percentages only. Also the Open Graph image."
    >
      <div className="kit-share">
        <ShareCardCanvas model={model} label="Share card sample" />
      </div>
    </Row>
  );
}

/* ---------- 09 Streaks ---------- */

const KIT_ANCHOR = '2025-10-10';
const KIT_DONE = [0, 1, 2, 3, 4, 5];

function StreaksRow() {
  const active = streakState(KIT_DONE, 5);
  const paused = streakState(KIT_DONE, 7);
  return (
    <Row
      n="09"
      title="Streaks"
      pills={['Principle 9 · Healthy streaks']}
      lede="This one counts paydays, not days, and a miss pauses the stack instead of wiping it."
    >
      <div className="kit-streaks">
        <StreakSummary streak={active} anchor={KIT_ANCHOR} />
        <PaydayTrack streak={active} anchor={KIT_ANCHOR} checkedPeriods={KIT_DONE} current={5} />
        <div>
          <StreakSummary streak={paused} anchor={KIT_ANCHOR} />
          <p className="kit-cap kit-never">
            <s>Streak lost. Back to 0.</s> Never this.
          </p>
        </div>
      </div>
      <Panel label="Stack · one chip per payday, one grey chip per pause">
        <div className="kit-wrap kit-end">
          <StreakStack stack={['in']} />
          <StreakStack stack={['in', 'in', 'in']} />
          <StreakStack stack={['in', 'in', 'miss', 'in']} />
          <StreakStack stack={active.stack} />
          <StreakStack stack={paused.stack} />
        </div>
      </Panel>
    </Row>
  );
}

/* ---------- 10 Onboarding ---------- */

const FRAME_CHIPS: [string, number][] = [
  ['1k', 40],
  ['100', 102],
  ['500', 164],
  ['25', 226],
];
const FRAME_JARS: [JarId, number][] = [
  ['housing', 30],
  ['groceries', 130],
  ['cars', 230],
  ['savings', 330],
];

function TourFrame({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="kit-frame">
      {FRAME_CHIPS.filter(([k]) => step === 1 || k !== '100').map(([k, left]) => (
        <div key={k} className="kit-frame-chip" style={{ left }}>
          <ChipView def={chipDef(k as '100')} size={44} />
        </div>
      ))}
      {FRAME_JARS.map(([id, left]) => (
        <div key={id} className="kit-frame-jar" style={{ left }}>
          <JarGlass
            jar={JARS.find((j) => j.id === id)!}
            stage={step === 3 && id === 'groceries' ? 'started' : 'empty'}
            pieces={
              step === 3 && id === 'groceries'
                ? layOut([{ id: 0, kind: '100' as const }]).pieces
                : []
            }
            glow={step === 2 && id === 'groceries'}
          />
        </div>
      ))}
      {step === 1 && (
        <>
          <div className="kit-frame-dim" />
          <div className="tour-spot kit-abs" style={{ left: 96, top: 26, width: 56, height: 56 }} />
          <div className="kit-frame-chip" style={{ left: 102, top: 32, zIndex: 22 }}>
            <ChipView def={chipDef('100')} size={44} />
          </div>
          <svg
            className="kit-abs kit-hand"
            width="40"
            height="44"
            viewBox="0 0 40 44"
            style={{ left: 130, top: 66 }}
            aria-hidden="true"
          >
            <path
              d="M10 4 V26 L4 22 Q1 21 2 25 L12 40 H30 L34 22 Q34 18 30 18 H26 V14 Q26 11 23 11 Q20 11 20 14 V12 Q20 9 17 9 Q14 9 14 12 V4 Q14 1 12 1 Q10 1 10 4 Z"
              fill="#f6f1e3"
              stroke="#1d1d1d"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <div className="tour-label kit-abs" style={{ left: 176, top: 74 }}>
            Grab a chip
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <svg
            className="kit-abs"
            width="432"
            height="380"
            viewBox="0 0 432 380"
            style={{ left: 0, top: 0 }}
            aria-hidden="true"
          >
            <path d="M124 80 Q120 180 160 236" className="tour-dash" />
            <path d="M150 228 L162 240 L166 224" className="tour-arrow" />
          </svg>
          <div className="kit-frame-chip" style={{ left: 104, top: 128 }}>
            <ChipView def={chipDef('100')} size={44} state="grabbed" />
          </div>
          <div className="tour-label kit-abs" style={{ left: 196, top: 150 }}>
            Drop it in a jar
          </div>
        </>
      )}
      {step === 3 && (
        <div className="kit-abs kit-frame-win">
          <div className="tour-win-row">
            <Goblin mood="impressed" size={72} decorative />
            <p className="bubble bubble-normal">Ooh, a grocery budget. $9,700.00 to go.</p>
          </div>
          <button type="button" className="btn btn-primary">
            Keep going
          </button>
        </div>
      )}
      <button type="button" className="tour-skip kit-abs kit-skip">
        Skip tour
      </button>
    </div>
  );
}

function OnboardingRow() {
  const steps: [1 | 2 | 3, string, string, string][] = [
    [
      1,
      '1 · Grab a chip',
      '0s',
      'Everything dims except one chip. A hand and a single line of copy.',
    ],
    [
      2,
      '2 · Drop it in a jar',
      'about 2s',
      'On grab, a dotted path points at Groceries and that jar glows. Any jar counts.',
    ],
    [
      3,
      '3 · First win',
      'under 5s',
      'The goblin reacts right away and shows what is left. Tour ends.',
    ],
  ];
  return (
    <Row
      n="10"
      title="Onboarding"
      pills={['Principle 10 · Onboarding by doing']}
      lede="No rules screen: the first move is the tutorial. Live version: Settings → Replay the tour."
    >
      <div className="kit-grid kit-cols-3">
        {steps.map(([step, title, time, cap]) => (
          <div key={step} className="kit-cell">
            <div className="kit-step-head">
              <span className="kit-step-title">{title}</span>
              <span className="kit-step-time">{time}</span>
            </div>
            <TourFrame step={step} />
            <div className="kit-cap">{cap}</div>
          </div>
        ))}
      </div>
    </Row>
  );
}

/* ---------- 11 Style sheet ---------- */

function Swatch({ name, hex }: { name: string; hex: string }) {
  return (
    <div className="kit-tok">
      <div className="kit-tok-sw" style={{ background: hex }} />
      <div className="kit-tok-name">{name}</div>
      <div className="kit-tok-hex">
        {hex.replace(
          /^rgba\(0, 0, 0, ([\d.]+)\)$/,
          (_, a: string) => `black ${Math.round(Number(a) * 100)}%`,
        )}
      </div>
    </div>
  );
}

function StyleRow() {
  const groups: [string, [string, string][]][] = [
    [
      'Surface + text',
      [
        ['felt', color.felt],
        ['felt-deep', color.feltDeep],
        ['panel', color.panel],
        ['cream', color.cream],
        ['muted', color.muted],
        ['ink', color.ink],
      ],
    ],
    [
      'Chips',
      [
        ['$1K', chipColor['1k']],
        ['$500', chipColor['500']],
        ['$100', chipColor['100']],
        ['$25', chipColor['25']],
        ['Rest / gold', chipColor.rest],
      ],
    ],
    ['Jar lids', JARS.map((j) => [j.name, jarColor[j.id]])],
    [
      'Goblin',
      [
        ['body', goblinColor.body],
        ['belly', goblinColor.belly],
        ['ears / arms', goblinColor.ears],
        ['brows', goblinColor.brows],
        ['tears', goblinColor.tears],
        ['blush', goblinColor.blush],
      ],
    ],
  ];
  const motionRows: [string, string, string][] = [
    ['--dur-hover', `${duration.hover}ms out`, 'Chip lift on hover'],
    ['--dur-grab', `${duration.grab}ms out`, 'Chip pick-up scale'],
    ['--dur-drop', `${duration.drop}ms in`, 'Chip falls into jar'],
    ['--dur-land', `${duration.land}ms spring`, 'Squash bounce, 8% overshoot'],
    ['--dur-glow', `${duration.glow}ms`, 'Jar hover glow'],
    ['--dur-goblin', `${duration.goblin}ms`, 'Expression swap + 4px hop'],
    ['--dur-meter', `${duration.meter}ms out`, 'Meter fill, badge count-up'],
    ['--dur-badge', `${duration.badge}ms`, 'Badge flip + shine'],
    ['--dur-confetti', `${duration.confetti}ms`, 'Finish confetti, 60 max'],
    ['--dur-pulse', '2.4s x3', 'Rest chip pulse, then stops'],
  ];
  return (
    <Row
      n="11"
      title="Style sheet"
      pills={['Tokens for the React build']}
      lede="src/styles/tokens.css and tokens.ts. Reduced motion sets every duration to 0 and shows the end state."
    >
      <Panel label="Color">
        <div className="kit-grid kit-cols-2">
          {groups.map(([title, items]) => (
            <div key={title} className="kit-cell">
              <div className="kit-cap-title">{title}</div>
              <div className="kit-wrap">
                {items.map(([n, h]) => (
                  <Swatch key={n} name={n} hex={h} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <div className="kit-flex">
        <Panel label="Type scale" className="kit-w520">
          {(
            [
              ['Display 46/800', 'kit-t-display', 'Feed the Jars'],
              ['H1 36/800', 'kit-t-h1', 'Every dollar'],
              ['H2 24/800', 'kit-t-h2', 'Has a job'],
              ['Number 40/800 tab', 'kit-t-num', '$9,800.00'],
              ['Body 15/400 Inter', 'kit-t-body', 'Drag chips into jars.'],
              ['Label 12/600 caps', 'eyebrow kit-t-label', 'Unemployed dollars'],
              ['Caption 12/400', 'kit-cap', 'Muted text, 7.9:1 on felt'],
            ] as const
          ).map(([k, cls, text]) => (
            <div key={k} className="kit-type">
              <span className="kit-type-key">{k}</span>
              <span className={cls}>{text}</span>
            </div>
          ))}
        </Panel>
        <Panel label="Radii + shadows" className="kit-w380">
          <div className="kit-grid kit-cols-4">
            {Object.entries(radius).map(([k, v]) => (
              <div key={k} className="kit-cell kit-center">
                <div
                  className="kit-radius"
                  style={{
                    borderRadius:
                      v === radius.jar
                        ? '8px 8px 18px 18px'
                        : v === radius.bubble
                          ? '14px 14px 14px 3px'
                          : v,
                  }}
                />
                <div className="kit-cap-title">{k}</div>
                <div className="kit-cap">{v}</div>
              </div>
            ))}
          </div>
          <div className="kit-grid kit-cols-4">
            {Object.entries(shadow).map(([k, v]) => (
              <div key={k} className="kit-cell kit-center">
                <div className="kit-shadow" style={{ boxShadow: v } as CSSProperties} />
                <div className="kit-cap-title">{k}</div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel label="Motion" className="kit-grow">
          {motionRows.map(([t, v, use]) => (
            <div key={t} className="kit-motion">
              <code>{t}</code>
              <span className="kit-motion-val">{v}</span>
              <span className="kit-cap">{use}</span>
            </div>
          ))}
        </Panel>
      </div>
    </Row>
  );
}

/* ---------- 12 Standalone goblin ---------- */

function StandaloneGoblin() {
  const [mood, setMood] = useState<GoblinMood>('cheering');
  const [size, setSize] = useState(240);
  return (
    <Row
      n="12"
      title="Gob Ross, the Budget Goblin"
      lede="The standalone export: one component, props mood and size."
    >
      <div className="kit-flex kit-start">
        <Goblin mood={mood} size={size} />
        <div className="kit-cell">
          <label className="kit-field">
            mood
            <select value={mood} onChange={(e) => setMood(e.target.value as GoblinMood)}>
              {GOBLIN_MOODS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="kit-field">
            size {size}
            <input
              type="range"
              min={24}
              max={600}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </label>
        </div>
      </div>
    </Row>
  );
}

/** ?og renders only the share card at full size, for capturing public/og.png. */
export function Kit() {
  if (new URLSearchParams(window.location.search).has('og')) {
    return (
      <div className="kit-og">
        <ShareCardCanvas model={shareCardModel(SAMPLE_SPLIT)} label="Open Graph card" />
      </div>
    );
  }
  return (
    <main className="kit">
      <header className="kit-top">
        <h1 className="title">Asset kit</h1>
        <p className="lede">
          Dev-only gallery: every component in every state, in the order of the design exports. Not
          included in production builds.
        </p>
        <nav className="kit-nav" aria-label="Rows">
          {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map((n) => (
            <a key={n} href={`#row-${n}`}>
              {n}
            </a>
          ))}
        </nav>
      </header>
      <ChipsRow />
      <JarsRow />
      <MeterRow />
      <GoblinRow />
      <CelebrationRow />
      <BadgesRow />
      <TrophyRow />
      <ShareRow />
      <StreaksRow />
      <OnboardingRow />
      <StyleRow />
      <StandaloneGoblin />
    </main>
  );
}
