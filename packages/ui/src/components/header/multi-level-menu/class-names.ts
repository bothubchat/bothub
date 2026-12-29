// The CSS of Icon first: the icons of the multi-level menu are icons with
// the classes of this module, as the styled(…Icon) parts were. Its module,
// not the component: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';

export { classes as multiLevelMenuClasses };

/** The classes of MultiLevelMenuArrowRight45. */
export const getMultiLevelMenuArrowRight45ClassName = (
  hidden: boolean,
): string =>
  hidden
    ? `${classes['arrow-right-45']} ${classes['arrow-right-45-hidden']}`
    : classes['arrow-right-45'];

/**
 * The classes of MultiLevelMenuSecondLevelArrowRight45, a
 * MultiLevelMenuArrowRight45 with the classes of the second level on top.
 */
export const getMultiLevelMenuSecondLevelArrowRight45ClassName = (
  hidden: boolean,
): string =>
  `${getMultiLevelMenuArrowRight45ClassName(hidden)} ${classes['second-level-arrow-right-45']}`;
