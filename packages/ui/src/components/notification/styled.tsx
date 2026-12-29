import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { notificationClasses } from './class-names';

/**
 * The text of a notification, for children that aren't a plain string (the
 * client app renders it, also with `dangerouslySetInnerHTML`). Its component
 * id is the class Notification gives its own text
 * (`bh-notification__text`), so `${NotificationText}` in a styled component
 * selects both. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const NotificationText = styled(Typography)
  .attrs({
    component: 'p',
    variant: 'body-m-regular',
    className: notificationClasses.text,
  })
  .withConfig({ componentId: notificationClasses.text })({});
