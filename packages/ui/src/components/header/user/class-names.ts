import classes from './styles.module.scss';
import type { HeaderVariant } from '../types';

export { classes as headerUserClasses };

/** The classes of HeaderUser, as HeaderUserStyled rendered them. */
export const getHeaderUserClassName = (
  variant: HeaderVariant,
  inMenu: boolean,
): string =>
  inMenu
    ? `${classes.root} ${classes['in-menu']} ${classes[`in-menu-${variant}`]}`
    : `${classes.root} ${classes[`bar-${variant}`]}`;
