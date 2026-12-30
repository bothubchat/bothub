// The CSS of Skeleton and Typography first: the texts are Typography elements
// and the avatar of the skeleton a Skeleton with the classes of this module.
// Their modules, not the components: a bundler keeps a bare import only of a
// file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as sidebarUserClasses };
