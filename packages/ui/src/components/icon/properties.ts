import { scaleValue } from '@/ui/styles/scale/static';

/** The custom property `Icon` sets inline for its size (`styles.module.scss`). */
export const iconSizeProperty = '--bothub-icon-size';

/**
 * The size of an icon as the CSS value IconStyled rendered for it: a number
 * is px, scaled like BothubStyleSheetManager scaled the px interpolated into
 * the styled component. Width and height scale the same.
 */
export const getIconSize = (size: number | string): string =>
  scaleValue('width', typeof size === 'number' ? `${size}px` : size);
