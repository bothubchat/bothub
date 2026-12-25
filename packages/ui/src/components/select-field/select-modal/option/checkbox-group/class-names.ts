// The CSS of Typography and Icon first: the counter, the show more button
// and the arrow of a group are those components with a class of this
// module, which overrides some of their rules (the color and alignment of
// Typography) at the same specificity. Their modules, not the components: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';

export { classes as selectFieldCheckboxGroupClasses };
