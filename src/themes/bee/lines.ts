import type { VoiceLines } from '../../logic/reactions';

/** The Budget Bee's lines. Moods and bubble styles stay as they are in TRIGGERS. */
export const BEE_LINES: VoiceLines = {
  asleep: [
    () => 'Zzz. This is a scheduled break. Zzz.',
    () => 'Zzz. Bzz. Zzz. Bzz.',
    () => 'Zzz. Back in five. Nobody touch the honey.',
  ],
  nudge: [
    (c) => `psst. ${c.left} is standing around. nobody stands around in my hive.`,
    (c) => `psst. ${c.left} needs a job. I have eight openings. right there.`,
    () => 'psst. hello? chips do not carry themselves. I checked.',
  ],
  victory: [
    () => 'Zero left! Best shift ever!',
    () => 'Every cent clocked in! Perfect!',
    () => 'Not a drop spilled! Bravo!',
  ],
  tears: [
    () => 'Every dollar has a job. That is all I ever wanted. For anyone.',
    () => 'Every dollar has a job. I need a minute. One minute. Okay, thirty seconds.',
  ],
  overBudget: [
    (c) => `We are ${c.over} over. Too much nectar, not enough jar. One chip back, please.`,
    (c) => `${c.over} over! No panic! Undo one chip and we are back on schedule.`,
  ],
  proud: [
    () => 'Debt smash is full. Employee of the month. It is you. I voted.',
    () => 'Debt smash jar full! I am putting this on the notice board.',
  ],
  cheering: [
    (c) => `${c.jar} is full! Next flower!`,
    (c) => `${c.jar}: done! Cap it!`,
    (c) => `${c.jar} is full. Go team, go!`,
  ],
  firstJob: [
    (c) => `First chip in! We have a ${c.noun} budget, people. ${c.left} to go.`,
    (c) => `A ${c.noun} budget! Love the energy. ${c.left} to go. Keep it moving.`,
  ],
  smug: [
    () => 'Did it my way, did we? Good. Gold star.',
    () => 'I made a plan, you followed it. That is called teamwork.',
    () => 'See? I am bossy because I am right.',
  ],
  scandalized: [
    () => 'The cats got more than the kitchen? Who approved this?',
    () => 'Cat tax beat Groceries! The cats do not even work here!',
  ],
  facepalm: [
    () => 'Over 30% to Fun money. That is not a lunch break. That is a festival.',
    () => 'Fun money is past 30%. I love a party. I also love a schedule.',
  ],
  impressed: [
    () => 'Savings at 20%! That is winter covered.',
    () => 'Savings hit 20%. Look at that shelf. Gorgeous.',
  ],
  hungry: [
    (c) => `${c.left}, eight jars, one bee. Let us get to work!`,
    () => 'Morning! Nothing is in the jars! Who is on jars? You are!',
    () => 'Clipboard ready. Jars empty. Pick one and go.',
  ],
  lastChip: [
    () => 'psst. the gold Rest chip mops up every drop.',
    (c) => `psst. ${c.left} left. gold Rest chip. then we all go home.`,
  ],
  debtNoSavings: [
    () => 'Great hustle on the debt. Now one chip in Savings, for winter.',
    () => 'Savings is empty and winter is a thing. One chip? Thank you.',
  ],
  housingHeavy: [
    () => 'Housing is over 35%. A good hive costs what it costs.',
    () => 'Big Housing jar! Does everyone get their own hexagon?',
  ],
  neutral: [
    (c) => `${c.left} still needs a job. I have a list.`,
    (c) => `Good pace. ${c.left} to go. Do not stop to smell the flowers.`,
    (c) => `${c.left} left! You are doing great! Next chip!`,
  ],
};
