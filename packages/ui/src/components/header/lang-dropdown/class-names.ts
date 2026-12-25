// The CSS of Icon and Typography first: the icon and the arrow of the
// toggler are icons with the classes of this module, the text a Typography
// element, as the styled(…) parts were. Their modules, not the components:
// a bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/icon/styles.module.scss';
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as headerLangDropdownClasses };

// The classes of the parts with a state, as the styled parts rendered them.

export const getHeaderLangDropdownTogglerClassName = (open: boolean): string =>
  open ? `${classes.toggler} ${classes['toggler-open']}` : classes.toggler;

export const getHeaderLangDropdownContentClassName = (open: boolean): string =>
  open ? `${classes.content} ${classes['content-open']}` : classes.content;
