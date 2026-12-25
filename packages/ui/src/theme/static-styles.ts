import type { Theme } from './types';
import { createThemeCssVariables, themeVariableName } from './vars';

// Not exported from the package: what the root ThemeProvider sets on :root
// for the static styles.

/**
 * The theme values the static styles read (`bh.$colors-…`, `bh.$tokens-…` in
 * `*.module.scss`). The root ThemeProvider sets only these on :root while
 * `cssVariables` is off, instead of every color and token. A test keeps the
 * list in sync with the styles.
 */
export const staticStyleThemePaths: readonly string[] = [
  'colors.accent.primary',
  'colors.accent.primaryLight',
  'colors.accent.strong',
  'colors.accent.strongDown',
  'colors.base.black',
  'colors.base.white',
  'colors.critic',
  'colors.gpt3',
  'colors.gpt4',
  'colors.gradient.deluxe',
  'colors.gradient.elite',
  'colors.gradient.elite20',
  'colors.gradient.enterprise',
  'colors.gradient.light',
  'colors.gradient.premium',
  'colors.grayScale.gray1',
  'colors.grayScale.gray2',
  'colors.grayScale.gray3',
  'colors.grayScale.gray4',
  'colors.grayScale.gray5',
  'colors.grayScale.gray6',
  'colors.grayScale.gray7',
  'colors.green',
  'colors.orange',
  'colors.premiumGradient',
  'default.colors.accent.primary',
  'default.colors.base.black',
  'default.colors.base.white',
  'default.colors.gradient.enterprise',
  'default.colors.grayScale.gray1',
  'default.colors.grayScale.gray3',
  'default.colors.grayScale.gray6',
  'default.colors.grayScale.gray7',
  'default.colors.premiumGradient',
  'tokens.accentAdaptive',
  'tokens.accentContrast',
  'tokens.accentForeground',
  'tokens.accentIcon',
  'tokens.accentPrimaryAlpha20',
  'tokens.accentPrimaryAlpha35',
  'tokens.accentPrimaryLightAlpha40',
  'tokens.accentPrimaryLightAlpha50',
  'tokens.badgeBackground',
  'tokens.borderFocus',
  'tokens.borderSecondary',
  'tokens.buttonPrimaryBackground',
  'tokens.buttonPrimaryText',
  'tokens.cardShadow',
  'tokens.divider',
  'tokens.dropzoneBorder',
  'tokens.fieldBackground',
  'tokens.fieldFocusBackground',
  'tokens.fieldFocusBackgroundSecondary',
  'tokens.fieldFocusIcon',
  'tokens.gray4Alpha75',
  'tokens.hoverOverlay',
  'tokens.iconMuted',
  'tokens.inkContrast',
  'tokens.inkLight',
  'tokens.interfaceText',
  'tokens.messageAccentDefault',
  'tokens.radioBackground',
  'tokens.scrollbarTrack',
  'tokens.skeletonFrom',
  'tokens.skeletonTo',
  'tokens.sliderArrowStroke',
  'tokens.sliderFadeMedium',
  'tokens.sliderFadeSmall',
  'tokens.surfaceActive',
  'tokens.surfaceElevated',
  'tokens.surfaceFieldText',
  'tokens.surfaceGlass',
  'tokens.surfaceGroupHeader',
  'tokens.surfaceGroupHeaderTransparent',
  'tokens.surfaceNotification',
  'tokens.surfaceRaised',
  'tokens.surfaceRaisedShadow',
  'tokens.surfaceSecondary',
  'tokens.surfaceTariff',
  'tokens.surfaceTertiary',
  'tokens.textDefault',
  'tokens.textSecondary',
  'tokens.textStrong',
  'tokens.textTertiary',
  'tokens.themeButtonBackground',
  'tokens.thumbShadow',
  'tokens.uploadedFileBorder',
  'tokens.userMessageText',
  'tokens.userMusicText',
  'tokens.voiceInputText',
  'tokens.voiceMessageText',
  'tokens.voiceWave',
  'tokens.voiceWavePlayed',
];

/** The CSS variables of `staticStyleThemePaths`. */
export function createStaticStyleCssVariables(
  theme: Theme,
): Record<string, string> {
  const variables = createThemeCssVariables(theme);

  return Object.fromEntries(
    staticStyleThemePaths.map((path) => {
      const name = themeVariableName(path);
      return [name, variables[name]];
    }),
  );
}
