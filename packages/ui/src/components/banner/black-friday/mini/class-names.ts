// The CSS of Typography first: the text is a Typography element, as the
// styled(Typography) part was, and overrides its color. Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as bannerMiniBlackFridayClasses };
