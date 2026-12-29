// The CSS of Button and Scrollbar first: the toggle class goes on a Button,
// the scrollbar class on the scrolling element of a Scrollbar and overrides
// its `width` at the same specificity. Their modules, not the components: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/button/styles.module.scss';
import '@/ui/components/scrollbar/styles.module.scss';
import classes from './styles.module.scss';

export { classes as menuDropdownClasses };
