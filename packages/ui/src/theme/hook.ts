import {
  createSharedContext,
  isServerReact,
  useSharedContext,
} from '@/ui/utils/server-context';
import { getServerTheme } from './server';
import type { Theme } from './types';

export const ThemeContext = createSharedContext<Theme | null>(null);

/**
 * The theme of the nearest ThemeProvider. In a server component its colors
 * are `var(--bothub-…)`.
 */
export function useTheme(): Theme {
  const theme =
    useSharedContext(ThemeContext) ?? (isServerReact ? getServerTheme() : null);

  if (!theme) {
    throw new Error('useTheme must be used within a ThemeProvider.');
  }

  return theme;
}
