import React, { useContext } from 'react';

/**
 * The style of a nested ThemeProvider's `display: contents` wrapper with
 * every variable that differs from the root's, `null` outside a nested
 * provider. A Portal renders outside that wrapper, under the root's
 * variables, so it wraps its children in one with this style. Its own module:
 * Portal doesn't load styled-components.
 */
export const NestedThemeStyleContext =
  React.createContext<React.CSSProperties | null>(null);

export const useNestedThemeStyle = (): React.CSSProperties | null =>
  useContext(NestedThemeStyleContext);
