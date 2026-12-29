// The CSS of Scrollbar first: the scrollbar class goes on the scrolling
// element of a Scrollbar, as the styled(Scrollbar) part did. Its module, not
// the component: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/scrollbar/styles.module.scss';
import classes from './styles.module.scss';

export { classes as bookmarksClasses };
