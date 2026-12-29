// The CSS of Typography, Skeleton, Button and Icon first: the label, the
// texts, the skeleton, the clear button and the icons of a SelectField are
// those components with a class of this module, which overrides some of
// their rules at the same specificity (the margin and color of Typography,
// the size of Skeleton). Their modules, not the components: a bundler keeps
// a bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';

export { classes as selectFieldClasses };

/** Custom properties of SelectField parts, set inline. */
export const selectFieldProperties = {
  /** The color swatch of a value with a `color`. */
  valueColor: '--bothub-select-field-value-color',
} as const;

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export const getSelectFieldClassName = (
  fullWidth: boolean,
  disabled: boolean,
): string =>
  join(
    classes.root,
    !fullWidth && classes['limited-width'],
    disabled && classes.disabled,
  );

export interface SelectFieldInputState {
  open: boolean;
  error: boolean;
  disabled: boolean;
  skeleton: boolean;
  blur: boolean;
  loading: boolean;
  multiple: boolean;
}

export const getSelectFieldInputClassName = ({
  open,
  error,
  disabled,
  skeleton,
  blur,
  loading,
  multiple,
}: SelectFieldInputState): string =>
  join(
    classes.input,
    multiple && classes['input-multiple'],
    blur && classes['input-blur'],
    open && classes['input-open'],
    error && classes['input-error'],
    disabled && classes['input-disabled'],
    loading && classes['input-loading'],
    skeleton && classes['input-skeleton'],
    !error && !disabled && !skeleton && classes['input-hoverable'],
    !disabled && classes['input-clearable'],
    !disabled && open && classes['input-clear-shown'],
  );

export const getSelectFieldInputNativeClassName = (disabled: boolean): string =>
  join(classes['input-native'], disabled && classes['input-native-disabled']);

export const selectFieldInputLeftSideClassName = join(
  classes['input-side'],
  classes['input-left-side'],
);

export const getSelectFieldSearchIconClassName = (focus: boolean): string =>
  focus
    ? join(classes['search-icon'], classes['search-icon-focus'])
    : classes['search-icon'];

export const getSelectFieldPlaceholderClassName = (open: boolean): string =>
  open
    ? join(classes.placeholder, classes['placeholder-open'])
    : classes.placeholder;

export const getSelectFieldArrowClassName = (open: boolean): string =>
  open ? join(classes.arrow, classes['arrow-open']) : classes.arrow;
