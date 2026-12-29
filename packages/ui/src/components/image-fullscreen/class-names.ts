// The CSS of Skeleton and Image first: the preview images are Image
// elements (with a Skeleton while they load) whose width and radius the
// module overrides at the same specificity. Their modules, not the
// components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/image/styles.module.scss';
import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';

export { classes as imageFullScreenClasses };

/** The custom property of the carousel buttons for the image width. */
export const imageFullScreenImageWidthProperty =
  '--bothub-image-fullscreen-image-width';

/**
 * The inline style of the carousel buttons: the width of the active image,
 * scaled like the px the styled component interpolated into `gap`.
 */
export const getImageFullScreenCarouselButtonsStyle = (
  imageWidth: number,
): React.CSSProperties =>
  ({
    [imageFullScreenImageWidthProperty]: scaleValue('gap', `${imageWidth}px`),
  }) as React.CSSProperties;

/** The classes of a preview image, as ImageFullScreenPreviewImage rendered them. */
export const getImageFullScreenPreviewImageClassName = (
  active: boolean,
): string =>
  active
    ? `${classes['preview-image']} ${classes['preview-image-active']}`
    : classes['preview-image'];
