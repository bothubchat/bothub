// The CSS of Typography first: the label overrides its color at the same
// specificity. Its module, not the component: a bundler keeps a bare import
// only of a file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { StepStatus } from './types';

export { classes as stepperClasses };

/** The classes of the parts of a step with this status. */
export const getStepClassNames = (status: StepStatus) => ({
  point: `${classes.point} ${classes[`point-${status}`]}`,
  value:
    status === 'incomplete'
      ? `${classes.value} ${classes['value-incomplete']}`
      : classes.value,
  check: `${classes.check} ${classes[`check-${status}`]}`,
  line: `${classes.line} ${classes[`line-${status}`]}`,
});
