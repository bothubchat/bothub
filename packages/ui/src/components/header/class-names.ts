// The CSS of Container first: the container of the header is a Container
// with the `container` class, as HeaderContainer was styled(Container). Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/container/styles.module.scss';
import classes from './styles.module.scss';
import type { HeaderVariant } from './types';

export { classes as headerClasses };

export type HeaderClassVariant = HeaderVariant | 'admin';

export type HeaderScreenSize = 'desktop' | 'tablet' | 'mobile';

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export const getHeaderClassName = (variant: HeaderClassVariant): string =>
  join(
    classes.root,
    variant === 'main' ? classes.main : classes.dashboard,
    variant === 'admin' && classes.admin,
  );

export const getHeaderContentClassName = (
  variant: HeaderClassVariant,
): string =>
  join(
    classes.content,
    variant === 'main' ? classes['content-main'] : classes['content-dashboard'],
    variant === 'admin' && classes['content-admin'],
  );

/**
 * The layout of `screenSize`: shown in its range of the dashboard
 * breakpoints. On mobile an `admin` header shows its tablet layout, the
 * others their mobile layout.
 */
export const getHeaderContainerContentClassName = (
  screenSize: HeaderScreenSize,
  variant: HeaderClassVariant,
): string =>
  join(
    classes['container-content'],
    screenSize === 'desktop' && classes['container-content-desktop'],
    screenSize === 'tablet' && classes['container-content-tablet'],
    (variant === 'admin' ? screenSize === 'tablet' : screenSize === 'mobile') &&
      classes['container-content-mobile'],
  );
