import React, { useCallback, useEffect, useRef } from 'react';
import { useMountTransition } from '@/ui/utils/useMountTransition';
import classes from './styles.module.scss';

export interface BackdropProps extends React.ComponentProps<'div'> {
  open: boolean;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => unknown;
  /** Called after the close animation has finished */
  onExited?: () => void;
  children?: React.ReactNode;
}

// `as` changes the element; it isn't in the public props.
type BackdropElementProps = Omit<
  BackdropProps,
  'open' | 'onClick' | 'onExited' | 'children'
> & {
  as?: React.ElementType;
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

  // Only the opacity is animated: animating backdrop-filter re-blurs the
  // whole screen on every frame
  const { isMounted, style } = useMountTransition(backdropRef, open, {
    from: { opacity: 0 },
    enter: { opacity: 1 },
    duration: 500,
    onExited,
  });

  const { as: Component = 'div', ...elementProps }: BackdropElementProps =
    props;
  const classNames = className ? `${classes.root} ${className}` : classes.root;

  return (
    isMounted && (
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
    )
  );
};
