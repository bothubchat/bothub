import type React from 'react';
import { getThemeValue, Theme, themeVariableName } from '@/ui/theme';

// The theme values the CSS of a preview reads: only these are set inline,
// not every variable as a nested ThemeProvider would. A test compares the
// list with the rules that match a preview and its tooltips.
const previewThemePaths = [
  // The button and its frame
  'colors.premiumGradient',
  'colors.grayScale.gray2',
  'colors.grayScale.gray4',
  'tokens.themeButtonBackground',
  'tokens.accentAdaptive',
  // The actions: `text` Buttons with an icon
  'colors.grayScale.gray1',
  'tokens.accentContrast',
  // The label of their tooltips; the box and the arrow are gray2
  'tokens.interfaceText',
] as const;

/** The CSS variables of `theme` for a preview, as an inline style. */
export const getPreviewStyle = (theme: Theme): React.CSSProperties =>
  Object.fromEntries(
    previewThemePaths.map((path) => [
      themeVariableName(path),
      getThemeValue(theme, path),
    ]),
  );
