// The CSS of Container and Typography first: the container of the footer is
// a Container with the `container` class, the label and the text are
// Typography elements, as the styled(Container) and styled(Typography)
// parts were. Their modules, not the components: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/container/styles.module.scss';
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as footerClasses };

/** The classes of the first column, FooterColumn with its own on top. */
export const footerMainColumnClassName = `${classes.column} ${classes['main-column']}`;
