// The CSS of Icon first: the arrow is an ArrowDownIcon with the class of
// this module. Its module, not the component: a bundler keeps a bare import
// only of a file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';

export { classes as headerUserInfoClasses };

// The classes of the parts.

export const getHeaderUserInfoClassName = (inMenu: boolean): string =>
  inMenu ? `${classes.root} ${classes['root-in-menu']}` : classes.root;

export const getHeaderUserInfoHeadClassName = (inMenu: boolean): string =>
  inMenu ? `${classes.head} ${classes['head-in-menu']}` : classes.head;

export const getHeaderUserInfoBodyClassName = (inMenu: boolean): string =>
  inMenu ? classes.body : `${classes.body} ${classes['body-bar']}`;
