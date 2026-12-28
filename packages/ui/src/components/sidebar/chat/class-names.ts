// The CSS of Skeleton and Typography first: the name of a row is a
// Typography element, the skeletons of a loading row are Skeleton elements
// with the classes of this module, as the styled(…) parts were. Their
// modules, not the components: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as sidebarChatClasses };

/** The classes of a selected row. */
export const activeRowClassName = `${classes.root} ${classes.active}`;

/** The classes of the name that holds the skeletons of a loading row. */
export const skeletonNameClassName = `${classes.name} ${classes['name-skeleton']}`;
