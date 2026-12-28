// The CSS of Image first: `.image` goes on the <img> of an Image, which has
// a class for its size. Its module, not the component: a bundler keeps a
// bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/image/styles.module.scss';
import classes from './styles.module.scss';

export { classes as themeCardClasses };
