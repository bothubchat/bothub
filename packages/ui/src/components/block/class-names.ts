// The CSS of Scrollbar first: the body's scrollbar class overrides some of
// its rules at the same specificity. Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/scrollbar/styles.module.scss';
import classes from './styles.module.scss';
import type { BlockVariant } from './types';

export { classes as blockClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export const getBlockClassName = (variant: BlockVariant): string =>
  join(classes.root, classes[variant]);

export const getBlockHeadClassName = (toolbar: boolean): string =>
  join(
    classes.head,
    toolbar ? classes['head-toolbar'] : classes['head-no-toolbar'],
  );

export const getBlockBodyClassName = (head: boolean): string =>
  join(classes.body, head && classes['body-head']);

export const getBlockBodyContentClassName = (
  head: boolean,
  fullHeight: boolean,
): string =>
  join(
    classes.content,
    head && classes['content-head'],
    fullHeight && classes['content-full-height'],
  );
