// The CSS of Typography first: the time at the pointer is a Typography whose
// color the module overrides at the same specificity. Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as videoTimeLineClasses };

const fullScreenClassName = `${classes.root} ${classes['full-screen']}`;

/** The classes of the timeline, as its styled part rendered them. */
export const getVideoTimeLineClassName = (isFullScreen: boolean): string =>
  isFullScreen ? fullScreenClassName : classes.root;
