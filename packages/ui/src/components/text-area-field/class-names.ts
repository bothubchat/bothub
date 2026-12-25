// The CSS of Typography and Skeleton first: the label, the error text and
// the skeleton of a TextAreaField override some of their rules at the same
// specificity. Their modules, not the components: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import classes from './styles.module.scss';

export { classes as textAreaFieldClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export const getTextAreaFieldClassName = (
  fullWidth: boolean,
  disabled: boolean,
): string =>
  join(
    classes.root,
    !fullWidth && classes['limited-width'],
    disabled && classes.disabled,
  );

export interface TextAreaFieldBlockState {
  focus: boolean;
  error: boolean;
  disabled: boolean;
  skeleton: boolean;
  glow?: boolean;
}

export const getTextAreaFieldBlockClassName = ({
  focus,
  error,
  disabled,
  skeleton,
  glow = false,
}: TextAreaFieldBlockState): string =>
  join(
    classes.block,
    focus && classes['block-focus'],
    error && classes['block-error'],
    disabled && classes['block-disabled'],
    skeleton && classes['block-skeleton'],
    glow && classes['block-glow'],
    !error && !disabled && !skeleton && classes['block-hoverable'],
  );
