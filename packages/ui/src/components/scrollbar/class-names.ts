import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';
import type { ScrollbarOverflow, ScrollbarVariant } from './types';

export { classes as scrollbarClasses };

/**
 * The custom properties of the scrollbar size (`styles.module.scss`): set by
 * a `.size-N` class or inline.
 */
export const scrollbarProperties = {
  size: '--bothub-scrollbar-size',
  radius: '--bothub-scrollbar-radius',
} as const;

export const joinClassNames = (
  ...classNames: (string | false | null | undefined)[]
): string => classNames.filter(Boolean).join(' ');

const sizeClassNames = classes as Readonly<Record<string, string | undefined>>;

/** The class of a common size (`styles.module.scss`), else undefined. */
const getSizeClassName = (size: number): string | undefined =>
  sizeClassNames[`size-${size}`];

/**
 * A size as the CSS value the styled component interpolated: px, scaled
 * like BothubStyleSheetManager scaled them.
 */
export const getScrollbarSize = (size: number): string =>
  scaleValue('width', `${size}px`);

export interface ScrollbarClassNameOptions {
  variant: ScrollbarVariant;
  size: number;
  disabled: boolean;
  overflow: ScrollbarOverflow;
}

/** The classes of the scrolling element, as ScrollbarContent rendered it. */
export const getScrollbarClassName = ({
  variant,
  size,
  disabled,
  overflow,
}: ScrollbarClassNameOptions): string =>
  joinClassNames(
    classes.root,
    overflow === 'visible' && classes.visible,
    disabled ? classes.disabled : classes.enabled,
    !disabled && variant === 'secondary' && classes.secondary,
    !disabled && getSizeClassName(size),
  );

/**
 * The inline style of the scrolling element: only a size without a class
 * sets its variables.
 */
export const getScrollbarStyle = ({
  variant,
  size,
  disabled,
}: Omit<ScrollbarClassNameOptions, 'overflow'>):
  | React.CSSProperties
  | undefined => {
  if (disabled || getSizeClassName(size) !== undefined) {
    return undefined;
  }

  const style: Record<string, string> = {
    [scrollbarProperties.size]: getScrollbarSize(size),
  };
  if (variant === 'secondary') {
    style[scrollbarProperties.radius] = scaleValue(
      'border-radius',
      `${size / 2}px`,
    );
  }

  return style;
};

/** The classes of the wrapper, as ScrollbarStyled rendered it. */
export const getScrollbarWrapperClassName = (
  overflow: ScrollbarOverflow,
): string =>
  joinClassNames(
    classes.wrapper,
    overflow === 'visible' && classes['wrapper-visible'],
  );
