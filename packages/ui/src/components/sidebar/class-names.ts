// The CSS of Divider and Scrollbar first: the dividers and the scrolling
// element of the body are theirs, with the classes of this module, as
// SidebarDivider was styled(Divider) and SidebarBodyScrollbarWrapper
// styled(Scrollbar). Their modules, not the components: a bundler keeps a
// bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/divider/styles.module.scss';
import '@/ui/components/scrollbar/styles.module.scss';
import classes from './styles.module.scss';

export { classes as sidebarClasses };

// The classes of the parts with a state, as the styled parts rendered them.

export const getSidebarClassName = (
  isOpen: boolean,
  isHide: boolean,
  isOpenOnTablet: boolean,
): string => {
  const widthClassName = isOpen ? classes.open : classes.collapsed;
  const className = `${classes.root} ${isHide ? classes.hidden : widthClassName}`;

  return isOpenOnTablet
    ? `${className} ${classes['open-on-tablet']}`
    : className;
};

export const getSidebarTopClassName = (isOpen: boolean): string =>
  isOpen ? `${classes.top} ${classes['top-open']}` : classes.top;

export const getSidebarWrapperClassName = (
  isScrollable: boolean,
  isOpen: boolean,
): string =>
  isScrollable && isOpen
    ? `${classes.wrapper} ${classes['wrapper-scrollable']}`
    : classes.wrapper;

export const getSidebarBodyScrollbarClassName = (isOpen: boolean): string =>
  isOpen
    ? classes['body-scrollbar']
    : `${classes['body-scrollbar']} ${classes['body-scrollbar-collapsed']}`;

export const getSidebarToolbarClassName = (isOpen: boolean): string =>
  isOpen
    ? classes.toolbar
    : `${classes.toolbar} ${classes['toolbar-collapsed']}`;

export const getSidebarHeadClassName = (isOpen: boolean): string =>
  isOpen ? `${classes.head} ${classes['head-open']}` : classes.head;

export const getSidebarDividerClassName = (isOpen: boolean): string =>
  isOpen
    ? classes.divider
    : `${classes.divider} ${classes['divider-collapsed']}`;
