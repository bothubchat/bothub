import React, { useContext } from 'react';
import type { Theme } from './types';

export const ThemeContext = React.createContext<Theme | null>(null);

/** The theme of the nearest ThemeProvider. */
export function useTheme(): Theme {
  const theme = useContext(ThemeContext);

  if (!theme) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }

  return theme;
}
