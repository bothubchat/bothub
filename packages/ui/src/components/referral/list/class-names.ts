// The CSS of Button first: the create button class goes on a Button and
// overrides its width at the same specificity. Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/button/styles.module.scss';
import classes from './styles.module.scss';

export { classes as referralsClasses };
