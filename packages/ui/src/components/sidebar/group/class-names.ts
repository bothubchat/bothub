// The CSS of Icon, Skeleton and Typography first: the arrow of a group is an
// icon, its name a Typography element and the parts of its skeleton Skeleton
// elements with the classes of this module, as the styled(…) parts were.
// Their modules, not the components: a bundler keeps a bare import only of a
// file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/icon/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as sidebarGroupClasses };

// The classes of the parts with a state, as the styled parts rendered them.

export const getSidebarGroupClassName = (isOver: boolean): string =>
  isOver ? `${classes.root} ${classes.over}` : classes.root;

export const getSidebarGroupHeadClassName = (
  active: boolean | undefined,
): string =>
  active ? `${classes.head} ${classes['head-active']}` : classes.head;

export const getSidebarGroupArrowClassName = (
  isOpen: boolean | undefined,
): string =>
  isOpen ? `${classes.arrow} ${classes['arrow-open']}` : classes.arrow;

/** The classes of the list of a skeleton group. */
export const skeletonListClassName = `${classes.list} ${classes['list-skeleton']}`;

/**
 * The classes of SidebarGroupsList. Without `isSidebarOpen` it follows the
 * sidebar by itself.
 */
export const getSidebarGroupsListClassName = (
  isSidebarOpen: boolean | undefined,
): string => {
  if (isSidebarOpen === undefined) {
    return `${classes['groups-list']} ${classes['groups-list-auto']}`;
  }

  return isSidebarOpen
    ? `${classes['groups-list']} ${classes['groups-list-open']}`
    : classes['groups-list'];
};
