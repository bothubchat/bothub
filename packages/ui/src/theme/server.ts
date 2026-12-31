import { standardDark } from './themes';
import type { Theme } from './types';
import { themeVar } from './vars';

/** The same object with a `var(--bothub-…)` instead of every string. */
const toVariables = <Value>(value: Value, path: string): Value => {
  if (typeof value === 'string') {
    return themeVar(path) as Value;
  }
  if (!value || typeof value !== 'object') {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      key,
      toVariables(child, `${path}.${key}`),
    ]),
  ) as Value;
};

let serverTheme: Theme | undefined;

/**
 * The theme in a server component, which doesn't know the one of the page:
 * colors and tokens are the CSS variables ThemeProvider sets, the rest is
 * from the standard dark theme.
 */
export const getServerTheme = (): Theme => {
  serverTheme ??= {
    ...standardDark,
    colors: toVariables(standardDark.colors, 'colors'),
    default: {
      ...standardDark.default,
      colors: toVariables(standardDark.default.colors, 'default.colors'),
    },
    tokens: toVariables(standardDark.tokens, 'tokens'),
  };

  return serverTheme;
};
