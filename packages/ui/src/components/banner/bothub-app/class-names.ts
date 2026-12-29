// The CSS of Typography first: the title and the description are Typography
// elements, as the styled(Typography) parts were, and override some of its
// rules. Its module, not the component: a bundler keeps a bare import only
// of a file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as bothubAppBannerClasses };
