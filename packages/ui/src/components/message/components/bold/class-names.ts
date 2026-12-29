// The CSS of Typography first: bold text is a Typography with a class that
// overrides its rules at the same specificity. Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import { createMessageColorClassNames } from '../class-names';
import classes from './styles.module.scss';

export { classes as messageBoldClasses };

export const messageBoldClassNames = createMessageColorClassNames(classes.root);
