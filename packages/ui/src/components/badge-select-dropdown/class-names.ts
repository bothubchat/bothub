// The CSS of Typography and Icon first: the label and the arrow of the
// trigger are those components with a class of this module. Their modules,
// not the components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import type React from 'react';
import classes from './styles.module.scss';

export { classes as badgeSelectDropdownClasses };

/** Custom properties of the trigger, set inline. */
export const badgeSelectDropdownProperties = {
  /** `colorButtonOpened`, the background while open. */
  colorOpened: '--bothub-badge-select-dropdown-color-opened',
} as const;

/** The classes of the trigger, as BadgeSelectDropdownTrigger rendered them. */
export const getBadgeSelectDropdownClassName = (
  active: boolean,
  colorOpened: string | undefined,
): string => {
  if (!active) {
    return classes.root;
  }

  return colorOpened
    ? `${classes.root} ${classes.active} ${classes['active-custom']}`
    : `${classes.root} ${classes.active}`;
};

/** The inline custom property of `colorButtonOpened`, if any. */
export const getBadgeSelectDropdownStyle = (
  colorOpened: string | undefined,
): React.CSSProperties | undefined =>
  colorOpened
    ? ({
        [badgeSelectDropdownProperties.colorOpened]: colorOpened,
      } as React.CSSProperties)
    : undefined;

export const getBadgeSelectDropdownArrowClassName = (open: boolean): string =>
  open ? `${classes.arrow} ${classes['arrow-open']}` : classes.arrow;
