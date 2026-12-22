import { goblinShapes } from '../art/goblinShapes';
import type { GoblinMood, Shape } from '../art/goblinShapes';
import { GOBLIN_LINES } from '../logic/reactions';
import type { Voice } from '../logic/reactions';
import { chipColor, color, goblinColor, jarColor, paletteVars } from '../styles/tokens';
import type { Palette } from '../styles/tokens';
import { ASTRONAUT_LINES } from './astronaut/lines';
import { astronautShapes } from './astronaut/shapes';
import {
  astronautChipColor,
  astronautColor,
  astronautJarColor,
  astronautSurface,
} from './astronaut/tokens';
import { DRAGON_LINES } from './dragon/lines';
import { dragonShapes } from './dragon/shapes';
import { dragonChipColor, dragonColor, dragonJarColor, dragonSurface } from './dragon/tokens';
import { ROBOT_LINES } from './robot/lines';
import { robotShapes } from './robot/shapes';
import { robotChipColor, robotColor, robotJarColor, robotSurface } from './robot/tokens';
import { YETI_LINES } from './yeti/lines';
import { yetiShapes } from './yeti/shapes';
import { yetiChipColor, yetiColor, yetiJarColor, yetiSurface } from './yeti/tokens';
import { BEE_LINES } from './bee/lines';
import { beeShapes } from './bee/shapes';
import { beeChipColor, beeColor, beeJarColor, beeSurface } from './bee/tokens';
import { OCTOPUS_LINES } from './octopus/lines';
import { octopusShapes } from './octopus/shapes';
import { octopusChipColor, octopusColor, octopusJarColor, octopusSurface } from './octopus/tokens';
import type { ThemeId } from './ids';

/**
 * A theme swaps the character, its lines and the colors. Rules, layout, jar names, chip values
 * and badges never change. Backgrounds, chip edges, lids and confetti are in themes.css.
 */
export interface Theme extends Voice, Palette {
  id: ThemeId;
  /** "The Budget ___" */
  name: string;
  /** Lowercase, for "The ___ nods approvingly." */
  noun: string;
  /** Finishes "Every dollar needs a job before ___." */
  calm: string;
  character: Record<keyof typeof goblinColor, string>;
  shapes: (mood: GoblinMood) => Shape[];
}

export const THEMES: Record<ThemeId, Theme> = {
  goblin: {
    id: 'goblin',
    name: 'Goblin',
    noun: 'goblin',
    calm: 'the goblin calms down',
    surface: color,
    chip: chipColor,
    jar: jarColor,
    character: goblinColor,
    shapes: goblinShapes,
    lines: GOBLIN_LINES,
  },
  astronaut: {
    id: 'astronaut',
    name: 'Astronaut',
    noun: 'astronaut',
    calm: 'splashdown',
    surface: astronautSurface,
    chip: astronautChipColor,
    jar: astronautJarColor,
    character: astronautColor,
    shapes: astronautShapes,
    lines: ASTRONAUT_LINES,
  },
  dragon: {
    id: 'dragon',
    name: 'Dragon',
    noun: 'dragon',
    calm: 'the dragon can rest',
    surface: dragonSurface,
    chip: dragonChipColor,
    jar: dragonJarColor,
    character: dragonColor,
    shapes: dragonShapes,
    lines: DRAGON_LINES,
  },
  robot: {
    id: 'robot',
    name: 'Robot',
    noun: 'robot',
    calm: 'this program ends',
    surface: robotSurface,
    chip: robotChipColor,
    jar: robotJarColor,
    character: robotColor,
    shapes: robotShapes,
    lines: ROBOT_LINES,
  },
  yeti: {
    id: 'yeti',
    name: 'Yeti',
    noun: 'yeti',
    calm: 'the cocoa is ready',
    surface: yetiSurface,
    chip: yetiChipColor,
    jar: yetiJarColor,
    character: yetiColor,
    shapes: yetiShapes,
    lines: YETI_LINES,
  },
  bee: {
    id: 'bee',
    name: 'Bee',
    noun: 'bee',
    calm: 'the hive can clock out',
    surface: beeSurface,
    chip: beeChipColor,
    jar: beeJarColor,
    character: beeColor,
    shapes: beeShapes,
    lines: BEE_LINES,
  },
  octopus: {
    id: 'octopus',
    name: 'Octopus',
    noun: 'octopus',
    calm: 'the tide turns',
    surface: octopusSurface,
    chip: octopusChipColor,
    jar: octopusJarColor,
    character: octopusColor,
    shapes: octopusShapes,
    lines: OCTOPUS_LINES,
  },
};

/**
 * The CSS variables a theme sets on the root element. The goblin sets none, so tokens.css and
 * the fallbacks in styles.css apply.
 */
export function themeVars(t: Theme): Record<string, string> {
  if (t.id === 'goblin') return {};
  const out = paletteVars(t);
  for (const kind of Object.keys(t.chip)) {
    out[`--chip-side-${kind}`] = `color-mix(in srgb, var(--chip-${kind}) 70%, black)`;
  }
  out['--chip-miss'] = 'color-mix(in srgb, var(--locked) 85%, white)';
  out['--chip-miss-side'] = 'var(--locked)';
  out['--medal-locked'] = 'color-mix(in srgb, var(--locked) 92%, white)';
  out['--scrim'] = 'color-mix(in srgb, var(--felt-deep) 60%, black)';
  out['--mystery'] = 'var(--muted-2)';
  out['--shadow-glow'] = '0 0 0 6px color-mix(in srgb, var(--chip-rest) 35%, transparent)';
  return out;
}
