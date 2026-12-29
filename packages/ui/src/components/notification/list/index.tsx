import React from 'react';
import { NotificationsProvider } from './context';
import { Portal } from '@/ui/components/portal';
import classes from './styles.module.scss';

export interface NotificationsProps extends React.PropsWithChildren {
  className?: string;
  'aria-label'?: string;
}

/**
 * The notifications of a page, in a portal at the bottom right. Styled with
 * an SCSS module.
 */
export const Notifications: React.FC<NotificationsProps> = ({
  className,
  children,
  'aria-label': ariaLabel,
}) => (
  <NotificationsProvider isInNotificationList>
    <Portal>
      <div
        className={className ? `${classes.root} ${className}` : classes.root}
        aria-label={ariaLabel}
      >
        <div
          className={classes.items}
          role="status"
          aria-live="polite"
          aria-atomic="false"
        >
          {children}
        </div>
      </div>
    </Portal>
  </NotificationsProvider>
);

export * from './context';
