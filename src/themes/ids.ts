/** Every selectable character, in picker order. The goblin is the default. */
export const THEME_IDS = [
  'goblin',
  'astronaut',
  'dragon',
  'robot',
  'yeti',
  'bee',
  'octopus',
] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const isThemeId = (x: unknown): x is ThemeId => THEME_IDS.includes(x as ThemeId);
