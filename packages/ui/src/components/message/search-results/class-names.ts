// The CSS of Typography and of the reasoning block first: the texts of a
// result override the colors both give them (search results are shown in a
// reasoning block). Their modules, not the components: a bundler keeps a
// bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/message/reasoning-block/styles.module.scss';
import classes from './styles.module.scss';

export { classes as searchResultsClasses };

const pendingLinkClassName = `${classes.link} ${classes['link-pending']}`;

export const getSearchResultsLinkClassName = (pending: boolean): string =>
  pending ? pendingLinkClassName : classes.link;
