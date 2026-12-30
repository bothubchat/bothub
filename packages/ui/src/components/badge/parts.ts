import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { BadgeVariant } from './types';
import { badgeClasses } from './class-names';

export interface BadgeTextProps {
  $variant?: BadgeVariant;
}

/** The text of a badge, for children that aren't a plain string. */
export const BadgeText = part(Typography)<BadgeTextProps>({
  variant: 'body-s-medium',
  className: badgeClasses.text,
});
