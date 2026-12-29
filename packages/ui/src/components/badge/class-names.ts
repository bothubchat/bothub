// The CSS of Typography and Skeleton first: the badge classes override some
// of their rules at the same specificity. Their modules, not the components:
// a bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import classes from './styles.module.scss';
import type { BadgeVariant } from './types';

export { classes as badgeClasses };

/** The classes of a badge element, as BadgeStyled rendered them. */
export const getBadgeClassName = ({
  variant,
  brick,
  skeleton,
}: {
  variant: BadgeVariant;
  brick: boolean;
  skeleton: boolean;
}): string =>
  [
    classes.root,
    classes[variant],
    brick && classes.brick,
    skeleton && classes.skeleton,
  ]
    .filter(Boolean)
    .join(' ');
