// The CSS of Icon first: the dots of the toggler are an icon with the class
// of this module, as SidebarDropdownTogglerIcon was styled(MenuDotIcon). Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/icon/styles.module.scss';
import classes from './styles.module.scss';

export { classes as sidebarDropdownClasses };
