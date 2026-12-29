import { PropsWithChildren, useEffect, useId, useRef, useState } from 'react';

import { createPortal } from 'react-dom';
import { NestedThemeScope } from '@/ui/theme/nested';
import { CloseIcon } from '@/ui/icons/close';
import { Typography } from '@/ui/components/typography';
import { useEventCallback, useEscapeLayer } from '@/ui/utils';
import classes from './styles.module.scss';

export type DrawerProps = {
  title?: string | null;
  open: boolean;
  onClose?(): void;
};

// Matches the transitions in ./styles.module.scss
const transitionDuration = 200;

export const Drawer = ({
  title,
  open,
  onClose,
  children,
}: PropsWithChildren<DrawerProps>) => {
  // Stays mounted after closing until the close transition has finished
  const [isMounted, setIsMounted] = useState(open);
  const [isOpened, setIsOpened] = useState(false);
  const componentRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleId = useId();

  const handleClose = useEventCallback(onClose);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearCloseTimer();

    if (open) {
      setIsMounted(true);
      return;
    }

    setIsOpened(false);
    closeTimerRef.current = setTimeout(() => {
      setIsMounted(false);
    }, transitionDuration);
  }, [open]);

  useEffect(() => {
    if (!open || !isMounted) {
      return;
    }

    // Apply the closed position first, so the opening transition runs
    componentRef.current?.getBoundingClientRect();
    setIsOpened(true);
  }, [open, isMounted]);

  useEffect(() => {
    if (!isOpened) {
      return;
    }

    document.body.classList.add('lock-scroll');
    return () => {
      document.body.classList.remove('lock-scroll');
    };
  }, [isOpened]);

  useEffect(() => clearCloseTimer, []);

  // Hides the drawer and reports it once the transition has finished,
  // the parent then sets `open` to false
  const requestClose = () => {
    if (!isOpened) {
      return;
    }

    setIsOpened(false);
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      handleClose();
    }, transitionDuration);
  };

  useEscapeLayer(open && isOpened, requestClose);

  if (!open && !isMounted) {
    return null;
  }

  // `_opened` is a global class (see the SCSS module), as it always was
  const openedClassName = isOpened ? ' _opened' : '';

  return createPortal(
    <NestedThemeScope>
      <div
        className={`${classes.overlay}${openedClassName}`}
        onClick={requestClose}
      />
      <div
        ref={componentRef}
        className={`${classes.root}${openedClassName}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
      >
        <div className={classes.header}>
          {title && (
            <Typography
              id={titleId}
              variant="body-xl-semibold"
            >
              {title}
            </Typography>
          )}
          <button
            className={classes['close-button']}
            onClick={requestClose}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>
        <div className={classes.content}>{children}</div>
      </div>
    </NestedThemeScope>,
    document.body,
  );
};
