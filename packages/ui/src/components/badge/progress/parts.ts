import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { badgeProgressClasses as classes } from './class-names';

/** The text of the badge, for children that aren't a plain string. */
export const BadgeProgressText = part(Typography)({
  variant: 'body-s-regular',
  className: classes.text,
});

/** A bold part of BadgeProgressText. */
export const BadgeProgressTextBold = part(Typography)({
  variant: 'body-s-medium',
  className: classes['text-bold'],
});
