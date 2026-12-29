// The CSS of Typography first: the label and code classes go on Typography
// elements. Its module, not the component: a bundler keeps a bare import
// only of a file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
// And of Image: the image class overrides the radius of its skeleton.
import '@/ui/components/image/styles.module.scss';
import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';
import type { TooltipAlign, TooltipPlacement, TooltipVariant } from './types';

export { classes as tooltipClasses };

/** The custom property a tooltip block sets inline for `contentWidth`. */
export const tooltipContentWidthProperty = '--bothub-tooltip-content-width';

const isCenterPlacement = (placement: TooltipPlacement): boolean =>
  placement === 'center-left' || placement === 'center-right';

const getAlignClassName = (
  placement: TooltipPlacement,
  align: TooltipAlign,
): string | undefined => {
  switch (align) {
    case 'left':
      return isCenterPlacement(placement) ? classes.center : classes.start;
    case 'center':
      return classes.center;
    case 'right':
      return isCenterPlacement(placement) ? classes.center : classes.end;
  }

  switch (placement) {
    case 'top-left':
      return classes.start;
    case 'top':
    case 'center-left':
    case 'center-right':
      return classes.center;
    case 'top-right':
      return classes.end;
  }

  return undefined;
};

const getDirectionClassName = (
  placement: TooltipPlacement,
  inverted: boolean,
): string | undefined => {
  switch (placement) {
    case 'center-left':
      return inverted ? classes['row-reverse'] : classes.row;
    case 'center-right':
      return inverted ? classes.row : classes['row-reverse'];
  }

  // A column, like the root.
  return undefined;
};

/** The classes of the popup, as TooltipStyled rendered them. */
export const getTooltipClassName = (
  placement: TooltipPlacement,
  align: TooltipAlign,
  inverted: boolean,
): string =>
  [
    classes.root,
    getDirectionClassName(placement, inverted),
    getAlignClassName(placement, align),
  ]
    .filter(Boolean)
    .join(' ');

const blockVariantClasses: Record<TooltipVariant, string> = {
  primary: classes['block-primary'],
  secondary: classes['block-secondary'],
};

/** The classes of the box with the label, as TooltipBlock rendered them. */
export const getTooltipBlockClassName = (
  variant: TooltipVariant,
  contentWidth: number | undefined,
): string =>
  [
    classes.block,
    blockVariantClasses[variant],
    typeof contentWidth === 'number' && classes['block-width'],
  ]
    .filter(Boolean)
    .join(' ');

/**
 * The inline style of the box with a `contentWidth`, scaled like the px the
 * styled component interpolated into `max-width`.
 */
export const getTooltipBlockStyle = (
  contentWidth: number | undefined,
): React.CSSProperties | undefined =>
  typeof contentWidth === 'number'
    ? ({
        [tooltipContentWidthProperty]: scaleValue(
          'max-width',
          `${contentWidth}px`,
        ),
      } as React.CSSProperties)
    : undefined;
