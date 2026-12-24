import React from 'react';
import { animated, useTransition } from '@react-spring/web';
import { ScrollbarShadowSide } from './types';
import { useScrollbar } from '../context';
import {
  getScrollbarSize,
  joinClassNames,
  scrollbarProperties,
} from '../class-names';
import classes from './styles.module.scss';

export interface ScrollbarShadowProps {
  side: ScrollbarShadowSide;
  size?: number;
  color?: string;
}

const sizeClassNames = classes as Readonly<Record<string, string | undefined>>;

// Along a side the shadow leaves the scrollbar out, but when disabled.
const sideClassNames: Record<
  ScrollbarShadowSide,
  { side: string; size: string; disabled: string; gradient: string }
> = {
  left: {
    side: classes.left,
    size: classes.vertical,
    disabled: classes['vertical-disabled'],
    gradient: classes['gradient-left'],
  },
  right: {
    side: classes.right,
    size: classes.vertical,
    disabled: classes['vertical-disabled'],
    gradient: classes['gradient-right'],
  },
  top: {
    side: classes.top,
    size: classes.horizontal,
    disabled: classes['horizontal-disabled'],
    gradient: classes['gradient-top'],
  },
  bottom: {
    side: classes.bottom,
    size: classes.horizontal,
    disabled: classes['horizontal-disabled'],
    gradient: classes['gradient-bottom'],
  },
};

const getShadowClassName = (
  side: ScrollbarShadowSide,
  scrollbarSize: number,
  disabled: boolean,
): string => {
  const sideClasses = sideClassNames[side];

  return disabled
    ? joinClassNames(classes.root, sideClasses.side, sideClasses.disabled)
    : joinClassNames(
        classes.root,
        sideClasses.side,
        sideClasses.size,
        sizeClassNames[`size-${scrollbarSize}`],
      );
};

/**
 * The inline style of a shadow: only a scrollbar size without a class sets
 * its variable.
 */
const getShadowStyle = (
  scrollbarSize: number,
  disabled: boolean,
): React.CSSProperties | undefined =>
  disabled || sizeClassNames[`size-${scrollbarSize}`] !== undefined
    ? undefined
    : ({
        [scrollbarProperties.size]: getScrollbarSize(scrollbarSize),
      } as React.CSSProperties);

/**
 * A shadow at a side of a Scrollbar with `scrollShadows`, shown while there
 * is more to scroll to that side. Styled with an SCSS module.
 */
export const ScrollbarShadow: React.FC<ScrollbarShadowProps> = ({
  side,
  ...props
}) => {
  const {
    scrollbarSize,
    scrollShadows,
    disabled,
    isLeft: isLeftVisible,
    isRight: isRightVisible,
    isTop: isTopVisible,
    isBottom: isBottomVisible,
  } = useScrollbar();

  const size: number = props.size ?? scrollShadows?.size ?? 60;
  // Without a color the gradient comes from the CSS (the background of a
  // scrollbar, `gray4` of the theme).
  const color: string | undefined =
    props.color ?? scrollShadows?.color ?? undefined;

  const isLeft: boolean = side === 'left';
  const isRight: boolean = side === 'right';
  const isTop: boolean = side === 'top';
  const isBottom: boolean = side === 'bottom';

  const initialStyle: Record<string, string | number> = {
    opacity: 0,
  };
  if (isLeft || isRight) {
    initialStyle.width = 0;
  } else if (isTop || isBottom) {
    initialStyle.height = 0;
  }

  const animateStyle: Record<string, string | number> = {
    opacity: 1,
  };
  if (isLeft || isRight) {
    animateStyle.width = size;
  } else if (isTop || isBottom) {
    animateStyle.height = size;
  }

  const visible =
    (isLeftVisible && isLeft) ||
    (isRightVisible && isRight) ||
    (isTopVisible && isTop) ||
    (isBottomVisible && isBottom);

  const transition = useTransition(visible, {
    from: initialStyle,
    enter: animateStyle,
    leave: initialStyle,
  });

  return transition(
    (style, item) =>
      item && (
        <span
          className={getShadowClassName(side, scrollbarSize, disabled)}
          style={getShadowStyle(scrollbarSize, disabled)}
        >
          <animated.span
            className={
              color === undefined
                ? joinClassNames(classes.content, sideClassNames[side].gradient)
                : classes.content
            }
            style={
              color === undefined
                ? style
                : {
                    ...style,
                    background: `linear-gradient(to ${side}, rgba(0, 0, 0, 0), ${color})`,
                  }
            }
          />
        </span>
      ),
  );
};

export * from './types';
