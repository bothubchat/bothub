// The CSS of Typography first: the chip text is a Typography and the order
// of their rules stays the one of the former styled(Typography). The
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { ChipVariant } from './types';

export { classes as chipClasses };

/**
 * The classes of a chip element, as ChipStyled rendered them; `includes`
 * for its content, as ChipIncludes rendered it.
 */
export const getChipClassName = (
  variant: ChipVariant,
  includes = false,
): string =>
  [classes.root, classes[variant], includes && classes.includes]
    .filter(Boolean)
    .join(' ');
