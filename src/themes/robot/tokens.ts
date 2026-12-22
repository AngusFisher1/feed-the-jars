/** Robot theme colors. Same token names and jobs as tokens.ts, new values. */
export const robotSurface = {
  felt: '#1e1f22',
  feltDeep: '#141518',
  panel: 'rgba(255, 255, 255, 0.07)',
  cream: '#f2f3ee',
  muted: '#c4c8c6',
  muted2: '#a3a9a8',
  ink: '#1e1f22',
  cardMuted: '#565b5c',
  locked: '#35383c',
  shelf: '#0d0e10',
  neg: '#ff8a80',
  chipInk: '#1d1d1d',
  goldSoft: '#ffe58a',
} as const;

export const robotChipColor = {
  '1k': '#8a3ff2',
  '500': '#ff8f3f',
  '100': '#0a78c2',
  '25': '#d4226f',
  rest: '#ffdb2e',
} as const;

export const robotJarColor = {
  housing: '#ff935c',
  groceries: '#93e07a',
  cars: '#4fc8ff',
  bills: '#bf94ff',
  debt: '#ff555c',
  savings: '#ffdd4a',
  fun: '#ff97d6',
  cats: '#bfb7ab',
} as const;

export const robotColor = {
  body: '#dccfb6',
  belly: '#142330',
  ears: '#ff4f8b',
  brows: '#7df3ff',
  tears: '#5aa9ff',
  blush: '#ff7fae',
  eye: '#7df3ff',
  pupil: '#142330',
  tongue: '#ff4f8b',
  knuckle: '#a3967e',
} as const;
