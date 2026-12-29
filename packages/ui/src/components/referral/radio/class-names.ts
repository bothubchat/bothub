// The CSS of Typography first: the cells of the table are Typography
// elements and override some of its rules at the same specificity. Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as referralRadioClasses };

/** The classes of the root, as ReferralRadioStyled rendered it. */
export const getReferralRadioClassName = (
  checked: boolean,
  skeleton: boolean,
): string => {
  if (skeleton) {
    return classes.root;
  }

  return checked
    ? `${classes.root} ${classes.checked}`
    : `${classes.root} ${classes.hoverable}`;
};

/** The classes of the label, as ReferralRadioContent rendered it. */
export const getReferralRadioContentClassName = (
  checked: boolean,
  skeleton: boolean,
): string => {
  if (skeleton) {
    return `${classes.content} ${classes['content-skeleton']}`;
  }

  return checked
    ? `${classes.content} ${classes['content-checked']}`
    : classes.content;
};
