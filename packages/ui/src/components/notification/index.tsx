import React, { useCallback, useRef, useState } from 'react';
import { ErrorBigIcon } from '@/ui/icons/error-big';
import { InfoBigIcon } from '@/ui/icons/info-big';
import { SuccessBigIcon } from '@/ui/icons/success-big';
import { WarningBigIcon } from '@/ui/icons/warning-big';
import { CloseIcon } from '@/ui/icons/close';
import { Loader } from '@/ui/components/loader';
import { Button } from '@/ui/components/button';
import { Typography } from '@/ui/components/typography';
import { NotificationVariant } from './types';
import { useNotifications } from './list';
import { useEventCallback } from '@/ui/utils';
import { useMountTransition } from '@/ui/utils/useMountTransition';
import {
  getNotificationClassName,
  getNotificationProgressClassName,
  notificationClasses as classes,
} from './class-names';

export type NotificationCloseEventHandler = (notificationId: string) => unknown;

export interface NotificationProps {
  className?: string;
  variant?: NotificationVariant;
  autoClose?: number | false;
  notificationId?: string;
  title?: string;
  children?: React.ReactNode;
  onClose?: NotificationCloseEventHandler;
  closeAriaLabel?: string;
}

export const Notification: React.FC<NotificationProps> = ({
  className,
  variant = 'info',
  autoClose = 5000,
  notificationId = 'unknown',
  title,
  children,
  onClose,
  closeAriaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const { isInNotificationList } = useNotifications();
  const hasTitleAndChildren = !!children && !!title;

  let iconComponent: React.FC;
  switch (variant) {
    case 'info':
      iconComponent = InfoBigIcon;
      break;
    case 'warn':
      iconComponent = WarningBigIcon;
      break;
    case 'error':
      iconComponent = ErrorBigIcon;
      break;
    case 'success':
      iconComponent = SuccessBigIcon;
      break;
    case 'loading':
      iconComponent = Loader;
  }

  const close = useEventCallback(() => {
    if (!isOpen) {
      return;
    }

    setIsOpen(false);
    // In the list it closes with an animation first
    if (!isInNotificationList) {
      onClose?.(notificationId);
    }
  });

  // The progress bar is a CSS animation that pauses on hover, so the
  // countdown doesn't rerender the notification on every frame
  const handleProgressEnd = useCallback(
    (event: React.AnimationEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) {
        close();
      }
    },
    [close],
  );

  const notificationRef = useRef<HTMLDivElement>(null);
  const { isMounted, style } = useMountTransition(
    notificationRef,
    isOpen,
    isInNotificationList
      ? {
          from: { opacity: 0, transform: 'translateX(412px)' },
          enter: { opacity: 1, transform: 'translateX(0px)' },
          duration: 250,
          onExited: () => onClose?.(notificationId),
        }
      : { from: {}, enter: {}, duration: 0 },
  );

  const Icon = iconComponent;

  return (
    isMounted && (
      <div
        ref={notificationRef}
        style={style}
        className={
          className
            ? `${getNotificationClassName(variant)} ${className}`
            : getNotificationClassName(variant)
        }
      >
        {autoClose ? (
          <div
            key={autoClose}
            className={getNotificationProgressClassName(variant)}
            style={{ animationDuration: `${autoClose}ms` }}
            onAnimationEnd={handleProgressEnd}
          />
        ) : null}

        <div
          className={
            hasTitleAndChildren
              ? `${classes.content} ${classes['content-text']}`
              : classes.content
          }
        >
          <div
            className={
              hasTitleAndChildren
                ? `${classes.left} ${classes['left-text']}`
                : classes.left
            }
          >
            <Icon />
            <div className={classes['info-block']}>
              <Typography
                component="h3"
                variant="body-m-semibold"
                className={classes.title}
              >
                {title ?? children}
              </Typography>
              {hasTitleAndChildren && typeof children === 'string' ? (
                <Typography
                  component="p"
                  variant="body-m-regular"
                  className={classes.text}
                >
                  {children}
                </Typography>
              ) : null}
              {hasTitleAndChildren && typeof children !== 'string'
                ? children
                : null}
            </div>
          </div>
          <div className={classes.right}>
            <Button
              variant="text"
              aria-label={closeAriaLabel}
              onClick={close}
            >
              <CloseIcon />
            </Button>
          </div>
        </div>
      </div>
    )
  );
};

export * from './types';
export * from './list';
export * from './parts';
