import { themeVariableName } from '@/ui/theme/vars';

/**
 * The colors the sidebar gives to its icons, as the CSS variables of the
 * theme (the root ThemeProvider sets them): a row doesn't read the theme in
 * JS for the icon of its menu, so a theme switch doesn't re-render it.
 */
export const sidebarIconColors = {
  white: `var(${themeVariableName('colors.base.white')})`,
  gray1: `var(${themeVariableName('colors.grayScale.gray1')})`,
} as const;
