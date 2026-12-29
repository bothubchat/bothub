import { createMessageColorClassNames } from '../class-names';
import classes from './styles.module.scss';

export { classes as messageBlockquoteClasses };

export const messageBlockquoteClassNames = createMessageColorClassNames(
  classes.root,
  classes.colored,
);
