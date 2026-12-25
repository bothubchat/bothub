// The CSS of Typography first: the texts of the list are Typography
// elements with a class of this module, which overrides their color, text
// alignment and padding at the same specificity. Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { SelectFieldSize } from '../../../types';

export { classes as selectFieldOptionsClasses };

const listClassNames: Partial<Record<SelectFieldSize, string>> = {
  small: `${classes.root} ${classes.small}`,
  md: `${classes.root} ${classes.md}`,
  large: `${classes.root} ${classes.large}`,
};

/** The classes of the list, as SelectFieldOptionsStyled rendered them. */
export const getSelectFieldOptionsClassName = (size: SelectFieldSize): string =>
  listClassNames[size] ?? classes.root;

const emptyClassNames: Partial<Record<SelectFieldSize, string>> = {
  small: `${classes.empty} ${classes['empty-small']}`,
  md: `${classes.empty} ${classes['empty-md']}`,
  large: `${classes.empty} ${classes['empty-large']}`,
};

export const getSelectFieldEmptyClassName = (size: SelectFieldSize): string =>
  emptyClassNames[size] ?? classes.empty;

export const getSelectFieldRadioClassName = (
  selected: boolean | undefined,
  disabled: boolean | undefined,
): string =>
  [
    classes.radio,
    selected && classes['radio-selected'],
    disabled && classes['radio-disabled'],
  ]
    .filter(Boolean)
    .join(' ');
