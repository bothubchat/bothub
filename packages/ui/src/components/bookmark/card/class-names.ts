// The CSS of Typography and Skeleton first: the name goes on a Typography
// element, the line of a skeleton card on a Skeleton, and they override some
// of their rules at the same specificity. Their modules, not the components:
// a bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import type React from 'react';
import classes from './styles.module.scss';

export { classes as bookmarkCardClasses };

/** The custom property a line sets inline for `color`. */
export const bookmarkCardColorProperty = '--bothub-bookmark-card-color';

/** The classes of the card, as BookmarkCardStyled rendered it. */
export const getBookmarkCardClassName = (skeleton: boolean): string =>
  skeleton ? `${classes.root} ${classes.skeleton}` : classes.root;

/** The classes of the line, as BookmrakCardLine rendered it. */
export const getBookmarkCardLineClassName = (skeleton: boolean): string =>
  skeleton ? `${classes.line} ${classes['line-skeleton']}` : classes.line;

/** The inline style of a line with a `color`. */
export const getBookmarkCardLineStyle = (
  color: string | undefined,
): React.CSSProperties | undefined =>
  color === undefined
    ? undefined
    : ({ [bookmarkCardColorProperty]: color } as React.CSSProperties);
