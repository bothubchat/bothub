import React, { useCallback, useEffect, useRef } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { useEventCallback } from '@/ui/utils';
import classes from './styles.module.scss';

export interface BackdropProps
  extends React.ComponentProps<typeof animated.div> {
  open: boolean;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => unknown;
  /** Called after the close animation has finished */
  onExited?: () => void;
  children?: React.ReactNode;
}

// What a styled() wrapper passes on besides the backdrop props: with
// `forwardedAs` it picks the element as `as`, like it did when Backdrop
// rendered a styled component. `theme` and `forwardedAs` never reached the
// DOM.
type BackdropElementProps = Omit<
  BackdropProps,
  'open' | 'onClick' | 'onExited' | 'children'
> & {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

// Shared by all open backdrops, so closing a nested modal doesn't unlock
// the page scroll under the outer one
let scrollLockCount = 0;
let bodyOverflowBeforeLock = '';

const lockBodyScroll = () => {
  if (scrollLockCount === 0) {
    bodyOverflowBeforeLock = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  scrollLockCount += 1;
};

const unlockBodyScroll = () => {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    if (bodyOverflowBeforeLock) {
      document.body.style.overflow = bodyOverflowBeforeLock;
    } else {
      document.body.style.removeProperty('overflow');
    }
  }
};

/**
 * Dims and blurs the page under an overlay. Styled with an SCSS module.
 */
export const Backdrop: React.FC<BackdropProps> = ({
  open,
  onClick,
  onExited,
  children,
  className,
  ...props
}) => {
  const backdropRef = useRef<HTMLDivElement>(null);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === backdropRef.current) {
        onClick?.(event);
      }
    },
    [onClick, backdropRef],
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    lockBodyScroll();
    return unlockBodyScroll;
  }, [open]);

  const handleExited = useEventCallback(onExited);

  // Only the opacity is animated: animating backdrop-filter re-blurs the
  // whole screen on every frame
  const backdropTransition = useTransition(open, {
    from: { opacity: 0 },
    enter: { opacity: 1 },
    leave: { opacity: 0 },
    onDestroyed: (item) => {
      if (item) {
        handleExited();
      }
    },
  });

  const {
    as: Component = animated.div,
    ...elementProps
  }: BackdropElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const classNames = className ? `${classes.root} ${className}` : classes.root;

  return backdropTransition(
    (style, item) =>
      item && (
        <Component
          {...elementProps}
          ref={backdropRef}
          className={classNames}
          onClick={handleClick}
          style={{
            ...style,
            ...(props.style || {}),
          }}
        >
          {children}
        </Component>
      ),
  );
};
