// The CSS of Typography first: the text of a cell is a Typography whose
// text-align the module overrides at the same specificity. Its module, not
// the component: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { TableCellSize } from './types';

export { classes as tableCellClasses };

const sizeClasses = classes as Readonly<Record<string, string | undefined>>;

/** The classes of a cell, as TableCellStyled rendered them. */
export const getTableCellClassName = (size: TableCellSize): string =>
  `${classes.root} ${sizeClasses[size] ?? ''}`.trim();
