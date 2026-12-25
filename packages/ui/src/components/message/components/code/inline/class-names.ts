// The CSS of Typography first: inline code is a Typography with classes that
// override its rules at the same specificity (see bold/class-names.ts).
import '@/ui/components/typography/styles.module.scss';
import type { MessageVariant } from '../../../types';
import {
  createMessageColorClassNames,
  getMessageColorKind,
} from '../../class-names';
import classes from './styles.module.scss';

export { classes as messageInlineCodeClasses };

const assistantClassNames = createMessageColorClassNames(
  classes.root,
  classes.colored,
);
const userClassNames = createMessageColorClassNames(
  `${classes.root} ${classes.user}`,
);

export const getMessageInlineCodeClassName = (
  variant: MessageVariant,
  color: string,
): string =>
  (variant === 'user' ? userClassNames : assistantClassNames)[
    getMessageColorKind(color)
  ];
