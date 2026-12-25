// The CSS of TextField first: the hex code class goes on a TextField and
// overrides its width at the same specificity. Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/text-field/styles.module.scss';
import classes from './styles.module.scss';

export { classes as colorPickerMenuClasses };
