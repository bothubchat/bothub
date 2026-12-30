import { part } from '@/ui/utils/part';
import { Typography } from '../typography';
import { footerClasses } from './class-names';

// The parts an app composes a footer of; the links take `as` (a router link).

export const FooterLogoLink = part('a')({
  className: footerClasses['logo-link'],
});

export const FooterColumn = part('div')({ className: footerClasses.column });

export const FooterColumnLabel = part(Typography)({
  className: footerClasses['column-label'],
});

export const FooterNav = part('nav')({ className: footerClasses.nav });

export const FooterText = part(Typography)({ className: footerClasses.text });

export const FooterNavLink = part('a')({
  className: footerClasses['nav-link'],
});
