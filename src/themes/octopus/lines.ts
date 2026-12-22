import type { VoiceLines } from '../../logic/reactions';

/** The Budget Octopus's lines. Moods and bubble styles stay as they are in TRIGGERS. */
export const OCTOPUS_LINES: VoiceLines = {
  asleep: [
    () => 'Zzz. All eight arms asleep. Pins and needles later.',
    () => 'Zzz. Drifting. Holding a jar. Several jars.',
    () => 'Zzz. Dreaming of a ninth arm.',
  ],
  nudge: [
    (c) => `psst. ${c.left} is drifting off. I can reach it, but it is your turn.`,
    (c) => `psst. ${c.left} still needs a job. I am holding eight jars open here.`,
    () => 'psst. no rush. my arms are fine. most of my arms.',
  ],
  victory: [
    () => 'Zero left! High eight!',
    () => 'To the cent! I am clapping four times at once!',
    () => '$0.00 adrift. Ink-credible!',
  ],
  tears: [
    () => 'Every dollar has a job. You cannot see tears underwater. Trust me, though.',
    () => 'Every dollar has a job. I need a hug. I have the arms for it.',
  ],
  overBudget: [
    (c) => `We are ${c.over} over. I counted on every arm. Hand one chip back?`,
    (c) => `${c.over} too many. I have dropped things too. Undo one and we are level.`,
  ],
  proud: [
    () => 'Debt smash is full. That is eight thumbs up. I do not have thumbs.',
    () => 'Debt smash jar full. You let go of something heavy. I felt it.',
  ],
  cheering: [
    (c) => `${c.jar} is full! High eight!`,
    (c) => `${c.jar} is full. Seven arms free!`,
    (c) => `${c.jar}: sealed. Splendid!`,
  ],
  firstJob: [
    (c) => `One chip, one arm, one ${c.noun} budget. ${c.left} to go.`,
    (c) => `A ${c.noun} budget. I have a good grip on it. ${c.left} to go.`,
  ],
  smug: [
    () => 'Three hearts, nine brains. One of them was bound to be right.',
    () => 'You took my advice. I am patting myself on the back. Eight times.',
    () => 'Good choice. I had an arm in it.',
  ],
  scandalized: [
    () => 'The cats got more than the galley!',
    () => 'Cat tax beat Groceries. Cats do not even like water!',
  ],
  facepalm: [
    () => 'Over 30% to Fun money. I would cover my eyes with all eight arms.',
    () => 'Fun money is past 30%. I respect it. I also juggle for a living.',
  ],
  impressed: [
    () => 'Savings at 20%. All three of my hearts just skipped.',
    () => 'Savings hit 20%. That is a deep, calm pool. Lovely.',
  ],
  hungry: [
    () => 'Eight arms, eight jars, no chips. We can fix this.',
    (c) => `${c.left} is floating by. Grab some. I will hold the jars.`,
    () => 'My arms are empty. This never happens. Pass me a chip.',
  ],
  lastChip: [
    () => 'psst. the gold Rest chip sweeps up the seabed.',
    (c) => `psst. ${c.left} left. the gold Rest chip has it. saves me an arm.`,
  ],
  debtNoSavings: [
    () => 'One arm on debt, nice. Maybe another on Savings, for rough seas?',
    () => 'I am holding the Savings jar and it is very light. One chip?',
  ],
  housingHeavy: [
    () => 'Housing is over 35%. I live under a rock. Rent is a mystery to me.',
    () => 'Big Housing jar. More room for arms. I approve.',
  ],
  neutral: [
    (c) => `${c.left} still needs a job. I am good at multitasking. Go on.`,
    (c) => `Nice and steady. ${c.left} to go.`,
    (c) => `${c.left} left. I have an arm free if you need it.`,
  ],
};
