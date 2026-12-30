import { scaleValue } from '@/ui/styles/scale/static';

/** The custom property `Icon` sets inline for its size (`styles.module.scss`). */
export const iconSizeProperty = '--bothub-icon-size';

/**
 * The size of an icon as a CSS value: a number is px, scaled like the px of
 * the SCSS. Width and height scale the same.
 */
export const getIconSize = (size: number | string): string =>
  scaleValue('width', typeof size === 'number' ? `${size}px` : size);
