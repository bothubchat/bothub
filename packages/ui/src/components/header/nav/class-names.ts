import classes from './styles.module.scss';
import type { HeaderVariant } from '../types';

export { classes as headerNavClasses };

/** The classes of the nav, as HeaderNavStyled rendered them. */
export const getHeaderNavClassName = (
  variant: HeaderVariant,
  inMenu: boolean,
): string =>
  inMenu
    ? `${classes.root} ${classes['in-menu']} ${classes[`in-menu-${variant}`]}`
    : variant === 'main'
      ? `${classes.root} ${classes.bar} ${classes['bar-main']}`
      : `${classes.root} ${classes.bar}`;
