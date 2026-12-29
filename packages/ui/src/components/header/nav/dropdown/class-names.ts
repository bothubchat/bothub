// The CSS of the nav links and of Icon first: the head of a dropdown is a
// nav link with the classes of this module on top (it was
// styled(HeaderNavLinkStyled)), the arrow an ArrowDownIcon with the `arrow`
// class. Their modules, not the components: a bundler keeps a bare import
// only of a file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/header/nav/link/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';
import type { HeaderVariant } from '../../types';
import { getHeaderNavLinkClassName } from '../link/class-names';

export { classes as headerNavDropdownClasses };

// The classes of each part, as the styled parts rendered them.

export const getHeaderNavDropdownClassName = (inMenu: boolean): string =>
  inMenu ? `${classes.root} ${classes['root-in-menu']}` : classes.root;

export const getHeaderNavDropdownHeadClassName = (
  variant: HeaderVariant,
  inMenu: boolean,
  active: boolean,
): string =>
  [
    getHeaderNavLinkClassName(variant, inMenu, active),
    classes.head,
    active ? classes['head-active'] : classes['head-inactive'],
    inMenu && classes['head-in-menu'],
  ]
    .filter(Boolean)
    .join(' ');

export const getHeaderNavDropdownBodyClassName = (inMenu: boolean): string =>
  `${classes.body} ${inMenu ? classes['body-in-menu'] : classes['body-bar']}`;
