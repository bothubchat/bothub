// The CSS of Skeleton first: the image skeleton overrides its radius at the
// same specificity. Its module, not the component: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/skeleton/styles.module.scss';
import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';

export { classes as imageClasses };

/** Custom properties the <img> of an Image sets inline for its size. */
export const imageProperties = {
  width: '--bothub-image-width',
  height: '--bothub-image-height',
} as const;

type ImageSize = string | number | undefined;

/**
 * A size as the styled components rendered it: a number is px, a string is
 * kept, and either is scaled like BothubStyleSheetManager scaled the values
 * interpolated into them.
 */
export const getImageSize = (
  property: 'width' | 'height',
  value: string | number,
): string =>
  scaleValue(property, typeof value === 'number' ? `${value}px` : value);

/**
 * The modifier classes and the size properties of an <img>, as ImageImg
 * rendered them: `width` and `height` only when set.
 */
export const getImageImgStyles = ({
  hidden,
  lazy,
  width,
  height,
}: {
  hidden: boolean;
  lazy?: boolean;
  width?: ImageSize;
  height?: ImageSize;
}): { className: string; style: React.CSSProperties } => {
  const classNames: string[] = [];
  const style: Record<string, string> = {};
  if (hidden) {
    classNames.push(lazy ? classes['hidden-lazy'] : classes.hidden);
  }
  if (typeof width === 'number' || typeof width === 'string') {
    classNames.push(classes.width);
    style[imageProperties.width] = getImageSize('width', width);
  }
  if (typeof height === 'number' || typeof height === 'string') {
    classNames.push(classes.height);
    style[imageProperties.height] = getImageSize('height', height);
  }

  return { className: classNames.join(' '), style };
};

/** Joins class names, skipping the empty ones. */
export const joinClassNames = (
  ...classNames: (string | false | undefined)[]
): string => classNames.filter(Boolean).join(' ');
