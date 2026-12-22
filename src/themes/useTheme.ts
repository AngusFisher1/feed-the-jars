import { createContext, useContext } from 'react';
import { THEMES } from './index';
import type { Theme } from './index';

/** The active theme. The goblin when nothing provides one (the /kit gallery). */
export const ThemeContext = createContext<Theme>(THEMES.goblin);

export const useTheme = () => useContext(ThemeContext);
