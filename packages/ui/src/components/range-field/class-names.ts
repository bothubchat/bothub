// The CSS of Typography and Skeleton first: the label, the error text and
// the skeleton of a RangeField override some of their rules at the same
// specificity. Their modules, not the components: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import classes from './styles.module.scss';

export { classes as rangeFieldClasses };

// The classes of each part, as the styled parts rendered them.

export const getRangeFieldClassName = (
  fullWidth: boolean,
  disabled: boolean,
): string =>
  [
    classes.root,
    !fullWidth && classes['limited-width'],
    disabled && classes.disabled,
  ]
    .filter(Boolean)
    .join(' ');

const rangeClassNames = {
  enabled: classes.range,
  disabled: `${classes.range} ${classes['range-disabled']}`,
};

export const getRangeFieldRangeClassName = (disabled: boolean): string =>
  disabled ? rangeClassNames.disabled : rangeClassNames.enabled;

const thumbClassNames = {
  enabled: classes.thumb,
  disabled: `${classes.thumb} ${classes['thumb-disabled']}`,
};

export const getRangeFieldThumbClassName = (disabled: boolean): string =>
  disabled ? thumbClassNames.disabled : thumbClassNames.enabled;
