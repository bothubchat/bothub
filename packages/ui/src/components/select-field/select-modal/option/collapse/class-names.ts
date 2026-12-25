// The CSS of Typography and Icon first: the text and the arrow of a
// collapse option are those components with a class of this module, which
// overrides the font weight of Typography at the same specificity. Their
// modules, not the components: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';
import type { SelectFieldSize } from '../../../types';

export { classes as selectFieldCollapseClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

const sizeClassNames: Record<
  SelectFieldSize,
  [root: string, head: string, side: string]
> = {
  small: [classes.small, classes['head-small'], classes['side-small']],
  md: [classes.md, classes['head-md'], classes['side-md']],
  large: [classes.large, classes['head-large'], classes['side-large']],
};

const getSizeClassNames = (size: SelectFieldSize) =>
  (sizeClassNames as Partial<typeof sizeClassNames>)[size] ?? [];

export const getSelectFieldCollapseClassName = (size: SelectFieldSize) =>
  join(classes.root, getSizeClassNames(size)[0]);

export const getSelectFieldCollapseHeadClassName = (
  size: SelectFieldSize,
  disabled: boolean,
) =>
  join(
    classes.head,
    getSizeClassNames(size)[1],
    disabled ? classes['head-disabled'] : classes['head-enabled'],
  );

export const getSelectFieldCollapseHeadSideClassName = (
  size: SelectFieldSize,
) => join(classes['head-side'], getSizeClassNames(size)[2]);

export const getSelectFieldCollapseIconSideClassName = (
  size: SelectFieldSize,
) => join(classes['icon-side'], getSizeClassNames(size)[2]);
