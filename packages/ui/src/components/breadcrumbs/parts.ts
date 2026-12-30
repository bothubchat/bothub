import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { breadcrumbsClasses as classes } from './class-names';

/**
 * An item of `Breadcrumbs`: a Typography `body-m-regular`, a link with a
 * hover color when rendered as `component="a"`.
 */
export const BreadcrumbsItem = part(Typography)(({ component }) => ({
  variant: 'body-m-regular',
  className:
    component === 'a' ? `${classes.item} ${classes.link}` : classes.item,
}));
