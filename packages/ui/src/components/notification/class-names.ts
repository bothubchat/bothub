// The CSS of Typography first: the text of a notification is a Typography
// whose margin and color the module overrides at the same specificity. Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { NotificationVariant } from './types';

export { classes as notificationClasses };

const variantClasses = classes as Readonly<Record<string, string | undefined>>;

/** The classes of a notification, as NotificationStyled rendered them. */
export const getNotificationClassName = (
  variant: NotificationVariant,
): string => `${classes.root} ${variantClasses[variant] ?? ''}`.trim();

/** The classes of the progress bar, as NotifyProgressBar rendered them. */
export const getNotificationProgressClassName = (
  variant: NotificationVariant,
): string =>
  `${classes.progress} ${variantClasses[`progress-${variant}`] ?? ''}`.trim();
