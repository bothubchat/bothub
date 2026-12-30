import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { notificationClasses } from './class-names';

/**
 * The text of a notification, for children that aren't a plain string: also
 * with `dangerouslySetInnerHTML`.
 */
export const NotificationText = part(Typography)({
  component: 'p',
  variant: 'body-m-regular',
  className: notificationClasses.text,
});
