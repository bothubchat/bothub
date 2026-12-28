// The CSS of Typography first: the block overrides the color and the size of
// the texts in it. Its module, not the component: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as reasoningBlockClasses };

export const getReasoningBlockClassName = (fullWidth: boolean): string =>
  fullWidth ? `${classes.root} ${classes['full-width']}` : classes.root;

export const getReasoningBlockArrowClassName = (open: boolean): string =>
  open ? `${classes.arrow} ${classes['arrow-open']}` : classes.arrow;

export const getReasoningBlockContentClassName = (
  reasoning: boolean,
  fullWidth: boolean,
): string => {
  const className = reasoning
    ? `${classes.content} ${classes['content-reasoning']}`
    : classes.content;

  return fullWidth ? `${className} ${classes['full-width']}` : className;
};
