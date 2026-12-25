// The CSS of Typography first: a rate is a Typography whose color the module
// overrides at the same specificity. Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as videoSpeedClasses };

const fullScreenClassName = `${classes.root} ${classes['full-screen']}`;
const selectedOptionClassName = `${classes.option} ${classes['option-selected']}`;

// The classes of each part, as the styled parts rendered them.

export const getVideoSpeedMenuClassName = (isFullScreen: boolean): string =>
  isFullScreen ? fullScreenClassName : classes.root;

export const getVideoSpeedOptionClassName = (isSelected: boolean): string =>
  isSelected ? selectedOptionClassName : classes.option;
