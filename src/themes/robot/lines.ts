import type { VoiceLines } from '../../logic/reactions';

/** The Budget Robot's lines. Moods and bubble styles stay as they are in TRIGGERS. */
export const ROBOT_LINES: VoiceLines = {
  asleep: [
    () => 'Zzz. Sleep mode. 45.000 seconds without input.',
    () => 'Zzz. Dreaming in spreadsheets.',
    () => 'Zzz. Defragmenting. Do not unplug.',
  ],
  nudge: [
    (c) => `psst. ${c.left} has been idle. so have I. only one of us minds.`,
    (c) => `psst. ${c.left} is unassigned. this is a reminder. it is also a hint.`,
    () => 'psst. waiting for input. any input. a chip would be ideal.',
  ],
  victory: [
    () => 'Remainder: 0.00. Flawless victory.',
    () => 'Zero error. I ran it twice.',
    () => '0.00. This is my favorite number.',
  ],
  tears: [
    () => 'Every dollar has a job. Fluid detected on screen. Cause: joy.',
    () => 'Every dollar has a job. I am not built to cry. And yet.',
  ],
  overBudget: [
    (c) => `Over by ${c.over}. Math does not allow this. I asked it. Undo one chip.`,
    (c) => `Error: ${c.over} not found. Solution: take one chip back. No harm done.`,
  ],
  proud: [
    () => 'Debt smash: 100%. Pride module activated. It is loud in here.',
    () => 'Debt smash is full. High score. Please enter your initials.',
  ],
  cheering: [
    (c) => `${c.jar}: 100%. Beep!`,
    (c) => `${c.jar} is full. Level up!`,
    (c) => `${c.jar} complete. Commencing dance.`,
  ],
  firstJob: [
    (c) => `First chip accepted. A ${c.noun} budget now exists. ${c.left} remaining.`,
    (c) => `Input received: a ${c.noun} budget. Progress is above zero. ${c.left} to go.`,
  ],
  smug: [
    () => 'My advice was correct. Logged. Backed up. Framed.',
    () => 'Prediction accuracy: 100%. Sample size: you.',
    () => 'You followed the instructions. My fan is spinning with joy.',
  ],
  scandalized: [
    () => 'Cats: 1. Groceries: 0. Recount!',
    () => 'Cat tax exceeds Groceries. The cats have found an exploit.',
  ],
  facepalm: [
    () => 'Fun money exceeds 30%. Fun levels: 11 out of 10.',
    () => 'Over 30% to Fun money. I ran the numbers. The numbers are at a party.',
  ],
  impressed: [
    () => 'Savings: 20%. New high score detected.',
    () => 'Savings reached 20%. Eyebrows raised by four pixels.',
  ],
  hungry: [
    (c) => `${c.left} available. 0 jars fed. Insert chip to continue.`,
    () => 'Eight jars. Zero chips. I find this inefficient.',
    () => 'Coin slot empty. This is not a metaphor.',
  ],
  lastChip: [
    () => 'psst. the gold Rest chip rounds nothing. it takes exactly what is left.',
    (c) => `psst. ${c.left} left. press the gold one. Rest. it completes the level.`,
  ],
  debtNoSavings: [
    () => 'Debt: going down. Savings: 0.00. Suggest one chip for backup power.',
    () => 'Savings returned an empty value. One chip would fix that.',
  ],
  housingHeavy: [
    () => 'Housing is above 35%. Walls confirmed. Roof confirmed. Carry on.',
    () => 'Housing is a large jar today. I live in a cabinet. I do not judge.',
  ],
  neutral: [
    (c) => `${c.left} needs a job. I would do it, but I have one.`,
    (c) => `Remaining: ${c.left}. Status: fine.`,
    (c) => `Processing. ${c.left} to go. You are doing it correctly.`,
  ],
};
