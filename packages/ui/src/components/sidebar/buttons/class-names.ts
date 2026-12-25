// The CSS of Button first: the buttons of the sidebar are Button elements
// with the classes of this module, as they were styled(Button). Its module,
// not the component: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/button/styles.module.scss';
import type { ButtonVariant } from '@/ui/components/button';
import classes from './styles.module.scss';

export { classes as sidebarButtonsClasses };

// The classes of the parts with a state, as the styled parts rendered them.

export const getSidebarButtonsClassName = (open: boolean): string =>
  open ? classes.root : `${classes.root} ${classes.collapsed}`;

export const getAddGroupButtonClassName = (
  variant: ButtonVariant | undefined,
): string =>
  variant === 'secondary'
    ? `${classes['add-group-button']} ${classes['add-group-button-secondary']}`
    : classes['add-group-button'];

/** Only the `primary` and `secondary` variants color the icon. */
const getIconButtonClassName = (
  button: 'edit-button' | 'search-button',
  variant: ButtonVariant | undefined,
): string =>
  variant === 'primary' || variant === 'secondary'
    ? `${classes[button]} ${classes[`${button}-${variant}`]}`
    : classes[button];

export const getEditButtonClassName = (
  variant: ButtonVariant | undefined,
): string => getIconButtonClassName('edit-button', variant);

export const getSearchButtonClassName = (
  variant: ButtonVariant | undefined,
): string => getIconButtonClassName('search-button', variant);
