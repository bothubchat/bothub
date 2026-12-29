// The CSS of Typography first: the name is a Typography element, as the
// styled(Typography) part was. Its module, not the component: a bundler
// keeps a bare import only of a file with side effects, and the package
// marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as bookmarkClasses };

/** The classes of a bookmark, as BookmarkStyled rendered it. */
export const getBookmarkClassName = (
  active: boolean,
  skeleton: boolean,
): string =>
  [
    classes.root,
    active && classes.active,
    !active && !skeleton && classes.hoverable,
    skeleton && classes.skeleton,
  ]
    .filter(Boolean)
    .join(' ');
