import classes from './styles.module.scss';
import type { HeaderVariant } from '../../types';

export { classes as headerNavLinkClasses };

/** The classes of a nav link, as HeaderNavLinkStyled rendered them. */
export const getHeaderNavLinkClassName = (
  variant: HeaderVariant,
  inMenu: boolean,
  active: boolean,
): string => {
  if (variant === 'main') {
    return inMenu
      ? `${classes.root} ${classes.main}`
      : `${classes.root} ${classes.bar} ${classes.main}`;
  }

  return `${classes.root} ${classes.bar} ${classes.dashboard} ${
    active ? classes['dashboard-active'] : classes['dashboard-inactive']
  }`;
};
