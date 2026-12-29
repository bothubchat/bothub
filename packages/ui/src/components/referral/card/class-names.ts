// The CSS of Typography and Button first: the text classes go on Typography
// elements, the withdraw button class on a Button, and override some of
// their rules at the same specificity. Their modules, not the components: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import classes from './styles.module.scss';

export { classes as referralCardClasses };
