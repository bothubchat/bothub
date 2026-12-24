// The CSS of Typography first: the text classes override its color at the
// same specificity. Its module, not the component: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as tabClasses };

const activeClassName = `${classes.root} ${classes.active}`;
const inactiveClassName = `${classes.root} ${classes.inactive}`;
const activeTextClassName = `${classes.text} ${classes['text-active']}`;

/** The classes of a tab button, as TabStyled rendered them. */
export const getTabClassName = (active: boolean): string =>
  active ? activeClassName : inactiveClassName;

/** The classes of the text of a tab, as TabText rendered them. */
export const getTabTextClassName = (active: boolean): string =>
  active ? activeTextClassName : classes.text;
