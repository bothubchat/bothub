// The CSS of Typography first: the label, the placeholder and the error
// text of a FileField override some of its rules at the same specificity.
// The module, not the component: a bundler keeps a bare import only of a
// file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as fileFieldClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export interface FileFieldState {
  error: boolean;
  disabled: boolean;
  open: boolean;
}

export const getFileFieldClassName = ({
  error,
  fullWidth,
  disabled,
  open,
}: FileFieldState & { fullWidth: boolean }): string =>
  join(
    classes.root,
    error && classes.error,
    disabled && classes.disabled,
    !fullWidth && classes['limited-width'],
    !open && classes.closed,
  );

export const getFileFieldBlockClassName = ({
  error,
  disabled,
  open,
}: FileFieldState): string =>
  join(
    classes.block,
    error && classes['block-error'],
    disabled && classes['block-disabled'],
    !open && classes['block-closed'],
  );
