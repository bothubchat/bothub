// The CSS of Typography, Skeleton and Image first: the text of a chip is a
// Typography, its image an Image (with a Skeleton while loading) whose
// radius the module overrides at the same specificity. Their modules, not
// the components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/image/styles.module.scss';
import classes from './styles.module.scss';
import type { ChipVariant } from './types';

export { classes as chipClasses };

/** The classes of a chip element; `includes` for its content. */
export const getChipClassName = (
  variant: ChipVariant,
  includes = false,
): string =>
  [classes.root, classes[variant], includes && classes.includes]
    .filter(Boolean)
    .join(' ');
