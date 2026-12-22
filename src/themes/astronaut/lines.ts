import type { VoiceLines } from '../../logic/reactions';

/** The Budget Astronaut's lines. Moods and bubble styles stay as they are in TRIGGERS. */
export const ASTRONAUT_LINES: VoiceLines = {
  asleep: [
    () => 'Zzz. Drifting. Dreaming of a fully fueled savings jar.',
    () => 'Zzz. Low power mode. Compound interest still running.',
    () => 'Zzz. Wake me when we reach payday.',
  ],
  nudge: [
    (c) => `psst. ${c.left} is floating around the cabin.`,
    (c) => `psst. ${c.left} still has no mission. no rush. space is patient.`,
    () => 'psst. comms check. the chips are still out here. so am I.',
  ],
  victory: [
    () => 'Zero dollars, zero cents. Perfect landing.',
    () => 'All funds accounted for. To the cent.',
    () => '$0.00 on the board. Plant the flag.',
  ],
  tears: [
    () => 'Every dollar has a job. My visor is fogging up. Technical issue.',
    () => 'Every dollar has a job. Tears do not fall in space. They just hover. Sniff.',
  ],
  overBudget: [
    (c) => `We are ${c.over} past our fuel supply. Bring one chip back aboard.`,
    (c) => `${c.over} over. Not an emergency. Undo one and we are back on course.`,
  ],
  proud: [
    () => 'Debt smash is full. I told the whole crew. The crew is me.',
    () => 'Debt smash jar full. That is a heavy booster you get to drop.',
  ],
  cheering: [
    (c) => `${c.jar} is full. Docking complete!`,
    (c) => `${c.jar} is fully fueled. Next!`,
    (c) => `${c.jar}: go for launch!`,
  ],
  firstJob: [
    (c) => `Liftoff. We have a ${c.noun} budget. ${c.left} to go.`,
    (c) => `First chip away, and it is a ${c.noun} budget. ${c.left} to go.`,
  ],
  smug: [
    () => 'As calculated.',
    () => 'You followed the flight plan. I am noting that in the log. Twice.',
    () => 'Good call. Mine, technically.',
  ],
  scandalized: [
    () => 'The cats are eating better than the crew.',
    () => 'Cat tax passed Groceries. The cats have the bridge.',
  ],
  facepalm: [
    () => 'Over 30% to Fun money. The flight plan did not mention a party deck.',
    () => 'Fun money is past 30%. I admire the ambition. Redrawing the chart.',
  ],
  impressed: [
    () => 'Savings at 20%. That is a lot of reserve oxygen.',
    () => 'Savings hit 20%. Cruising altitude. Lovely view from here.',
  ],
  hungry: [
    (c) => `${c.left} on the launch pad and nothing in the air. Shall we?`,
    () => 'Eight empty jars. One hungry astronaut. Send up a chip.',
    () => 'Awaiting first payload. Any jar will do.',
  ],
  lastChip: [
    () => 'psst. the gold Rest chip brings the last bit home.',
    (c) => `psst. only ${c.left} left. the gold Rest chip can land this.`,
  ],
  debtNoSavings: [
    () => 'Debt burn looks good. Maybe a chip in Savings, as backup oxygen?',
    () => 'Savings is on the dark side of the moon. Send a chip to check on it?',
  ],
  housingHeavy: [
    () => 'Housing is over 35% of the payload. In fairness, it is a very nice capsule.',
    () => 'Big Housing jar. I am in favor of walls. Especially out here.',
  ],
  neutral: [
    (c) => `${c.left} still needs a job.`,
    (c) => `Steady as she goes. ${c.left} still floating free.`,
    (c) => `Copy that. ${c.left} to go.`,
  ],
};
