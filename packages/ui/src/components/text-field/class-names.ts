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

// The classes of each part, as the styled parts rendered them. A variant
// other than `primary` has always been styled like `secondary`.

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
  focus?: boolean;
  hover?: boolean;
}

export const getTextFieldBlockClassName = ({
  variant,
  error,
  disabled,
  skeleton,
  focus = false,
  hover = false,
}: TextFieldBlockState): string => {
  const colored = !disabled && !skeleton;
  return join(
    classes.block,
    variant === 'primary'
      ? classes['block-primary']
      : classes['block-secondary'],
    (hover || focus) && classes['block-highlighted'],
    focus &&
      (variant === 'primary'
        ? classes['block-primary-focus']
        : classes['block-secondary-focus']),
    error && classes['block-error'],
    disabled && classes['block-disabled'],
    skeleton && classes['block-skeleton'],
    colored && classes['block-icons'],
    colored && focus && classes['block-icons-focus'],
    !disabled && classes['block-clearable'],
    !disabled && focus && classes['block-clear-shown'],
  );
};

// The input of a color field is hidden: a preview stands for it.
export const colorInputClassName = classes['input-color'];

const inputClassNames = {
  primary: join(classes.input, classes['input-primary']),
  secondary: join(classes.input, classes['input-secondary']),
};

export const getTextFieldInputClassName = (variant: Variant): string =>
  variant === 'primary' ? inputClassNames.primary : inputClassNames.secondary;
