// The CSS of Typography first: the value of a key is a Typography whose
// color the module overrides at the same specificity. Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as developerKeyClasses };

/** The classes of the key box, as DeveloperKeyStyled rendered them. */
export const getDeveloperKeyClassName = (skeleton: boolean): string =>
  `${classes.key} ${skeleton ? classes['key-skeleton'] : classes['key-interactive']}`;

/** The classes of the delete button, as DeveloperKeyDeleteButton rendered them. */
export const getDeveloperKeyDeleteButtonClassName = (
  skeleton: boolean,
): string =>
  `${classes['delete-button']} ${
    skeleton
      ? classes['delete-button-skeleton']
      : classes['delete-button-interactive']
  }`;
