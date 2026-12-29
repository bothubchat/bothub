// The CSS of Typography first: the texts of an item and of its tooltip are
// Typography elements with the classes of this module, as the
// styled(Typography) parts were. Its module, not the component: a bundler
// keeps a bare import only of a file with side effects, and the package
// marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as sidebarMenuClasses };

// The classes of the parts with a state, as the styled parts rendered them.

export const getSidebarMenuListClassName = (isSidebarOpen: boolean): string =>
  `${classes.list} ${classes[isSidebarOpen ? 'list-open' : 'list-collapsed']}`;

export const getSidebarMenuItemIconClassName = (active: boolean): string =>
  active
    ? `${classes['item-icon']} ${classes['item-icon-active']}`
    : classes['item-icon'];

export const getSidebarMenuItemTextClassName = (
  active: boolean,
  isSidebarOpen: boolean,
): string => {
  const className = active
    ? `${classes['item-text']} ${classes['item-text-active']}`
    : classes['item-text'];

  return isSidebarOpen
    ? className
    : `${className} ${classes['item-text-collapsed']}`;
};

export const getSidebarMenuTooltipClassName = (
  visible: boolean,
  hovered: boolean,
): string => {
  const className = `${classes.tooltip} ${classes[visible ? 'tooltip-visible' : 'tooltip-hidden']}`;

  return hovered ? `${className} ${classes['tooltip-hovered']}` : className;
};
