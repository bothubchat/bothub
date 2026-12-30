import { part } from '@/ui/utils/part';
import { headerClasses } from './class-names';

/** The link around the logo of a header, `as` a router link too. */
export const HeaderLogoLink = part('a')({
  className: headerClasses['logo-link'],
});
