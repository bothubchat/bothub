import React, { useContext, useMemo } from 'react';
import {
  GlobalStyle,
  GlobalStyleScope,
  toRule,
} from '@/ui/styles/global-style';
import { THEMES } from './themes';
import { ColorSchemeNames, ThemeMode } from './types.js';
import { ThemeTokenSource, withThemeTokens } from './tokens';
import { createThemeCssVariables } from './vars';
import { ThemeContext } from './hook';
import { NestedThemeStyleContext } from './nested';

// The CSS variables of the outer ThemeProvider. The outermost one sets them
// on :root, every color and token: styles always read colors through them.
// A nested provider sets the ones its theme changes on a `display: contents`
// wrapper of its children. A Portal inside it renders outside the wrapper, so
// it repeats every variable that differs from the root's on a wrapper of its
// own (NestedThemeStyleContext).
const ThemeVariablesContext = React.createContext<Record<
  string,
  string
> | null>(null);

const nestedThemeStyle = { display: 'contents' } as const;

export interface ThemeProviderProps extends React.PropsWithChildren {
  scheme?: ColorSchemeNames;
  mode?: ThemeMode;
  /** Tokens of a custom theme are always computed from its own colors. */
  customTheme?: ThemeTokenSource | null;
}

/**
 * The colors of the interface, as CSS variables: a switch of the theme
 * changes only them. Components that need a color in JS read `useTheme`.
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = React.memo(
  ({ scheme = 'standard', mode = 'dark', customTheme = null, children }) => {
    const outerVariables = useContext(ThemeVariablesContext);
    const outerNestedStyle = useContext(NestedThemeStyleContext);
    const isNested = outerVariables !== null;

    const theme = useMemo(
      () =>
        scheme !== 'custom'
          ? THEMES[scheme][mode]
          : customTheme
            ? withThemeTokens(customTheme)
            : THEMES.standard[mode],
      [scheme, mode, customTheme],
    );

    const variables = useMemo(() => createThemeCssVariables(theme), [theme]);

    const rootStyle = useMemo(
      () => (isNested ? null : toRule(':root', variables)),
      [variables, isNested],
    );

    // Only what differs from the outer theme. The wrapper is there even
    // without differences, so that a theme change doesn't remount children.
    const nestedVariablesStyle = useMemo(
      () =>
        outerVariables &&
        Object.entries(variables).reduce<React.CSSProperties>(
          (style, [name, value]) =>
            outerVariables[name] === value
              ? style
              : { ...style, [name]: value },
          nestedThemeStyle,
        ),
      [outerVariables, variables],
    );

    // For portals: what differs from the root, through every nested provider.
    const portalThemeStyle = useMemo(
      () =>
        nestedVariablesStyle && {
          ...outerNestedStyle,
          ...nestedVariablesStyle,
        },
      [outerNestedStyle, nestedVariablesStyle],
    );

    return (
      <ThemeVariablesContext.Provider value={variables}>
        <NestedThemeStyleContext.Provider value={portalThemeStyle}>
          <ThemeContext.Provider value={theme}>
            <GlobalStyleScope>
              {rootStyle && <GlobalStyle>{rootStyle}</GlobalStyle>}
              {nestedVariablesStyle ? (
                <div
                  data-bothub-theme=""
                  style={nestedVariablesStyle}
                >
                  {children}
                </div>
              ) : (
                children
              )}
            </GlobalStyleScope>
          </ThemeContext.Provider>
        </NestedThemeStyleContext.Provider>
      </ThemeVariablesContext.Provider>
    );
  },
);

export * from './types';
export { useTheme } from './hook';
export { ChatWidthProvider } from './chat-width';
export type { ChatWidthProviderProps } from './chat-width';
export * from './themes';
export * from './tokens';
export * from './vars';
