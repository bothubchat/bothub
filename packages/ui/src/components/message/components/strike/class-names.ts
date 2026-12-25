// The CSS of Typography first: struck out text is a Typography with a class that
// overrides its rules at the same specificity (see bold/class-names.ts).
import '@/ui/components/typography/styles.module.scss';
import { createMessageColorClassNames } from '../class-names';
import classes from './styles.module.scss';

export { classes as messageStrikeClasses };

export const messageStrikeClassNames = createMessageColorClassNames(
  classes.root,
  classes.colored,
);
