// The CSS of Typography and Badge first: the title and the text are
// Typography elements, the badge a Badge, as the styled parts were. Their
// modules, not the components: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/badge/styles.module.scss';
import classes from './styles.module.scss';

export { classes as bothubAppBannerMiniClasses };
