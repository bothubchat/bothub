// The wrapper class goes on the scrolling element of a Scrollbar; it sets
// none of the properties of the Scrollbar's own classes.
import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';
import type { ArrowsSize } from './types';

export { classes as sliderClasses };

/** The custom property of a gap without a class of its own. */
export const sliderGapProperty = '--bothub-slider-gap';

const gapClassNames = classes as Readonly<Record<string, string | undefined>>;

/** The class of a common gap (`styles.module.scss`), else undefined. */
const getGapClassName = (gap: number): string | undefined =>
  gapClassNames[`gap-${gap}`];

/** The classes of the scrolling element, as SliderWrapper rendered it. */
export const getSliderWrapperClassName = (gap: number): string =>
  `${classes.wrapper} ${getGapClassName(gap) ?? classes['gap-custom']}`;

/**
 * The inline style of the root: only a gap without a class sets its
 * variable, scaled like the px the styled component interpolated.
 */
export const getSliderStyle = (gap: number): React.CSSProperties | undefined =>
  getGapClassName(gap) === undefined
    ? ({
        [sliderGapProperty]: scaleValue('gap', `${gap}px`),
      } as React.CSSProperties)
    : undefined;

export interface SliderArrowState {
  left: boolean;
  arrowsSize: ArrowsSize;
  hidden: boolean;
}

/** The classes of an arrow, as SliderArrow rendered it. */
export const getSliderArrowClassName = ({
  left,
  arrowsSize,
  hidden,
}: SliderArrowState): string =>
  [
    classes.arrow,
    left ? classes.left : classes.right,
    classes[arrowsSize],
    hidden && classes.hidden,
  ]
    .filter(Boolean)
    .join(' ');
