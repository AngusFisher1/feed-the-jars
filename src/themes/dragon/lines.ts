import type { VoiceLines } from '../../logic/reactions';

/** The Budget Dragon's lines. Moods and bubble styles stay as they are in TRIGGERS. */
export const DRAGON_LINES: VoiceLines = {
  asleep: [
    () => 'Zzz. Sleeping on the pile. As one does.',
    () => 'Zzz. One eye open. Counting coins.',
    () => 'Zzz. Mine. Zzz. Ours. Fine.',
  ],
  nudge: [
    (c) => `psst. ${c.left} is just lying there. I can smell it.`,
    (c) => `psst. ${c.left} is outside the vault. I am being very calm about it.`,
    () => 'psst. unguarded gold. put it in a jar before I sit on it.',
  ],
  victory: [
    () => 'Not one coin loose. Magnificent.',
    () => 'To the cent! The hoard is perfect.',
    () => '$0.00 loose. I may roar.',
  ],
  tears: [
    () => 'Every dollar has a job. There is smoke in my eyes. My own smoke.',
    () => 'Every dollar has a job. The hoard has never looked so loved.',
  ],
  overBudget: [
    (c) => `${c.over} more than we have. I checked the cave twice. Take a chip back.`,
    (c) => `We are ${c.over} over. Even I cannot hoard gold that is not here. Undo one.`,
  ],
  proud: [
    () => 'Debt smash is full. I would let you touch the hoard. Briefly.',
    () => 'Debt smash jar full. Fewer hands on our gold. I am moved.',
  ],
  cheering: [
    (c) => `${c.jar} is full! Guard it!`,
    (c) => `${c.jar} is stuffed. Glorious!`,
    (c) => `${c.jar}: hoarded. Next!`,
  ],
  firstJob: [
    (c) => `The first coin of a ${c.noun} budget. I will remember it forever. ${c.left} to go.`,
    (c) => `A ${c.noun} budget. A fine start to a hoard. ${c.left} to go.`,
  ],
  smug: [
    () => 'Centuries of experience. You are welcome.',
    () => 'You listened to the dragon. Smart. Also safe.',
    () => 'I have a nose for gold. And for being right.',
  ],
  scandalized: [
    () => 'The cats have a bigger hoard than the pantry!',
    () => 'Cat tax beat Groceries. Cats are just small dragons.',
  ],
  facepalm: [
    () => 'Over 30% to Fun money. That is a very shiny pile of regret-free fun.',
    () => 'Fun money is past 30%. I once bought a second cave. I understand.',
  ],
  impressed: [
    () => 'Savings at 20%. Now that is a hoard.',
    () => 'Savings hit 20%. I got a little warm. That is a compliment.',
  ],
  hungry: [
    (c) => `${c.left} and eight empty jars. My tail is twitching.`,
    () => 'Empty jars make me nervous. Feed one. Any one.',
    () => 'I smell gold. I see no gold in jars. Explain.',
  ],
  lastChip: [
    () => 'psst. the gold Rest chip gathers every last coin.',
    (c) => `psst. ${c.left} left. the gold Rest chip. use the gold one. it is gold.`,
  ],
  debtNoSavings: [
    () => 'Good work on the debt. Now a coin for Savings? To sleep on.',
    () => 'Savings has no gold in it. I am not upset. Please put gold in it.',
  ],
  housingHeavy: [
    () => 'Housing is over 35%. A good cave is worth it. I would know.',
    () => 'Big Housing jar. Does it come with a moat? Just asking.',
  ],
  neutral: [
    (c) => `${c.left} still needs a job. I will watch it for you.`,
    (c) => `${c.left} left. Take your time. I live for centuries.`,
    (c) => `Good. ${c.left} still loose. Not that I am counting. I am counting.`,
  ],
};
