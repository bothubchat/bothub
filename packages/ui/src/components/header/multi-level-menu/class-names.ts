// The CSS of Icon first: the arrows of the multi-level menu are icons with
// the classes of this module. Its module, not the component: a bundler keeps
// a bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';

export { classes as multiLevelMenuClasses };

/** The classes of the arrow of a link in the first level. */
export const getMultiLevelMenuArrowRight45ClassName = (
  hidden: boolean,
): string =>
  hidden
    ? `${classes['arrow-right-45']} ${classes['arrow-right-45-hidden']}`
    : classes['arrow-right-45'];

/**
 * The classes of the arrow in the second level: those of the first level and
 * its own on top.
 */
export const getMultiLevelMenuSecondLevelArrowRight45ClassName = (
  hidden: boolean,
): string =>
  `${getMultiLevelMenuArrowRight45ClassName(hidden)} ${classes['second-level-arrow-right-45']}`;
