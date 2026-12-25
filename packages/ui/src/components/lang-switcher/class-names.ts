// The CSS of SelectField, Typography, Button and Icon first: the selects,
// texts, button and arrow of LangSwitcher are those components with a class
// of this module, which overrides some of their rules (the background of
// the SelectField trigger). Their modules, not the components: a bundler
// keeps a bare import only of a file with side effects, and the package
// marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/select-field/styles.module.scss';
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';

export { classes as langSwitcherClasses };
