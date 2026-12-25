// The CSS of Button, Skeleton and Typography first: the texts are Typography
// elements, the avatar of the skeleton a Skeleton and the logout button a
// Button with the classes of this module, as the styled(…) parts were. Their
// modules, not the components: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/button/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as sidebarUserClasses };

/**
 * The classes of SidebarUserInfoUpdateTariffBadgeText: the color of the
 * tariff it names, any case.
 */
export const getTariffBadgeTextClassName = (
  tariff: string | undefined,
): string => {
  switch (tariff?.toUpperCase()) {
    case 'FREE':
      return `${classes['update-tariff-badge-text']} ${classes['update-tariff-badge-text-free']}`;
    case 'BASIC':
      return `${classes['update-tariff-badge-text']} ${classes['update-tariff-badge-text-basic']}`;
    case 'PREMIUM':
    default:
      return `${classes['update-tariff-badge-text']} ${classes['update-tariff-badge-text-premium']}`;
  }
};
