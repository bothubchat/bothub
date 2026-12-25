// The CSS of the cells first: the table, its head and its rows override the
// borders, background and text color of their cells. Their module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/table/cell/styles.module.scss';
import classes from './styles.module.scss';

export { classes as tableClasses };

/** The classes of the `table`, as TableContent rendered them. */
export const getTableContentClassName = (fullWidth = false): string =>
  fullWidth ? `${classes.content} ${classes['full-width']}` : classes.content;
