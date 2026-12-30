// The CSS of Typography and Skeleton first: the label, the error text and
// the skeleton of a TextField override some of their rules at the same
// specificity. Their modules, not the components: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import classes from './styles.module.scss';
import type { Variant } from './types';

export { classes as textFieldClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part. A variant other than `primary` is styled like
// `secondary`.

export const getTextFieldClassName = (
  fullWidth: boolean,
  disabled: boolean,
): string =>
  join(
    classes.root,
    fullWidth && classes['full-width'],
    disabled && classes.disabled,
  );

export interface TextFieldBlockState {
  variant: Variant;
  error: boolean;
  disabled: boolean;
  skeleton: boolean;
}

export const getTextFieldBlockClassName = ({
  variant,
  error,
  disabled,
  skeleton,
}: TextFieldBlockState): string =>
  join(
    classes.block,
    variant === 'primary'
      ? classes['block-primary']
      : classes['block-secondary'],
    error && classes['block-error'],
    disabled && classes['block-disabled'],
    skeleton && classes['block-skeleton'],
    !disabled && !skeleton && classes['block-icons'],
    !disabled && classes['block-clearable'],
  );

const inputClassNames = {
  primary: join(classes.input, classes['input-primary']),
  secondary: join(classes.input, classes['input-secondary']),
};

export const getTextFieldInputClassName = (variant: Variant): string =>
  variant === 'primary' ? inputClassNames.primary : inputClassNames.secondary;
