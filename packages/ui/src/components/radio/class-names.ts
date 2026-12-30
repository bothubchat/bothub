// The CSS of Skeleton first: the circle of a skeleton radio overrides its
// size and radius at the same specificity. Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/skeleton/styles.module.scss';
import classes from './styles.module.scss';

export { classes as radioClasses };

/** The classes of the label element. */
export const getRadioClassName = (disabled: boolean): string =>
  disabled ? `${classes.root} ${classes.disabled}` : classes.root;

/** The classes of the circle. */
export const getRadioCircleClassName = (skeleton: boolean): string =>
  skeleton ? classes.circle : `${classes.circle} ${classes['circle-border']}`;
