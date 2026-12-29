import classes from './styles.module.scss';
import type { ThemeSwitcherMode } from './types';

export { classes as themeSwitcherClasses };

const itemBackgroundClassNames: Record<ThemeSwitcherMode, string> = {
  light: `${classes['item-background']} ${classes['item-background-light']}`,
  dark: `${classes['item-background']} ${classes['item-background-dark']}`,
  system: `${classes['item-background']} ${classes['item-background-system']}`,
};

/** The classes of the circle under the item of the current mode. */
export const getThemeSwitcherItemBackgroundClassName = (
  mode: ThemeSwitcherMode,
): string => itemBackgroundClassNames[mode] ?? classes['item-background'];
