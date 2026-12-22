import { useLayoutEffect } from 'react';
import type { ReactNode } from 'react';
import type { ThemeId } from './ids';
import { THEMES, themeVars } from './index';
import { ThemeContext } from './useTheme';

/** Puts a theme on the page (before paint, so there is no flash of goblin) and in context. */
export function ThemeProvider({ id, children }: { id: ThemeId; children: ReactNode }) {
  const theme = THEMES[id];
  useLayoutEffect(() => {
    const root = document.documentElement;
    const vars = themeVars(theme);
    root.dataset.theme = theme.id;
    for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.surface.felt);
    return () => {
      delete root.dataset.theme;
      for (const name of Object.keys(vars)) root.style.removeProperty(name);
    };
  }, [theme]);
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}
