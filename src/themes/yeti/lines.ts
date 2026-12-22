import type { VoiceLines } from '../../logic/reactions';

/** The Budget Yeti's lines. Moods and bubble styles stay as they are in TRIGGERS. */
export const YETI_LINES: VoiceLines = {
  asleep: [
    () => 'Zzz. Snowed in. Cozy. Zzz.',
    () => 'Zzz. Dreaming of a savings drift up to the roof.',
    () => 'Zzz. Five more minutes by the fire.',
  ],
  nudge: [
    (c) => `psst. ${c.left} is still out in the snow. it looks chilly.`,
    (c) => `psst. ${c.left} has no job yet. no hurry. I made cocoa.`,
    () => 'psst. are you warm enough? also, the chips are waiting.',
  ],
  victory: [
    () => 'Down to the last snowflake! Oh, well done!',
    () => 'Zero left over. Group hug!',
    () => 'Every cent is home safe!',
  ],
  tears: [
    () => 'Every dollar has a job. Sorry. I get like this. Come here.',
    () => 'Every dollar has a job. My whole face is damp. Good damp.',
  ],
  overBudget: [
    (c) => `We are ${c.over} over. It is all right. Take one chip back and breathe.`,
    (c) => `${c.over} too many. Happens to everyone up here. Undo one, then cocoa.`,
  ],
  proud: [
    () => 'Debt smash is full. I am so proud my fur is standing up.',
    () => 'Debt smash jar full. That was a big hill, and you climbed it.',
  ],
  cheering: [
    (c) => `${c.jar} is full! Snowball salute!`,
    (c) => `${c.jar} is all tucked in!`,
    (c) => `${c.jar} is full. Oh, lovely!`,
  ],
  firstJob: [
    (c) => `A ${c.noun} budget. What a gentle start. ${c.left} to go.`,
    (c) => `First snowflake down, on a ${c.noun} budget. ${c.left} to go.`,
  ],
  smug: [
    () => 'I had a cozy feeling about that one.',
    () => 'You took my advice. I am going to knit you something.',
    () => 'Told you. Softly, but I did tell you.',
  ],
  scandalized: [
    () => 'The cats got more than the kitchen! Oh my!',
    () => 'Cat tax passed Groceries. Do the cats at least share?',
  ],
  facepalm: [
    () => 'Over 30% to Fun money. That is a lot of sled rides. I do love sleds.',
    () => 'Fun money is past 30%. Someone is having a good winter.',
  ],
  impressed: [
    () => 'Savings at 20%. That will keep the fire going a long while.',
    () => 'Savings hit 20%. Oh, that is warm. That is really warm.',
  ],
  hungry: [
    (c) => `${c.left} and nowhere to go. Shall we find it a jar?`,
    () => 'The jars are empty and so is my mug. Jars first.',
    () => 'Pick any jar. There is no wrong one to start with.',
  ],
  lastChip: [
    () => 'psst. the gold Rest chip brings everyone in from the cold.',
    (c) => `psst. just ${c.left} left. the gold Rest chip will scoop it up.`,
  ],
  debtNoSavings: [
    () => 'You are doing great on debt. A little for Savings, for a stormy day?',
    () => 'Savings looks cold in there. One chip would warm it up.',
  ],
  housingHeavy: [
    () => 'Housing is over 35%. A warm lodge matters. I sleep in one.',
    () => 'Big Housing jar. I hope there is a fireplace.',
  ],
  neutral: [
    (c) => `${c.left} still needs a job. We have all evening.`,
    (c) => `Lovely. ${c.left} to go.`,
    (c) => `One chip at a time. ${c.left} left.`,
  ],
};
