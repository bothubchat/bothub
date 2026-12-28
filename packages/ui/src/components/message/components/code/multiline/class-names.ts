// The CSS of Typography first: the language is a Typography with a class
// that overrides its rules at the same specificity (see bold/class-names.ts).
import '@/ui/components/typography/styles.module.scss';
import type { MessageVariant } from '../../../types';
import { getMessageColorKind, MessageColorClassNames } from '../../class-names';
import classes from './styles.module.scss';

export { classes as messageMultilineCodeClasses };

const headClassNames = {
  default: classes.head,
  user: `${classes.head} ${classes['head-user']}`,
  colored: `${classes.head} ${classes['head-colored']}`,
};

export const getMessageMultilineCodeHeadClassName = (
  variant: MessageVariant,
  color: string,
): string => {
  if (variant === 'user') {
    return headClassNames.user;
  }
  return color === 'default' ? headClassNames.default : headClassNames.colored;
};

export const getMessageMultilineCodeFooterClassName = (
  variant: MessageVariant,
  color: string,
): string =>
  `${getMessageMultilineCodeHeadClassName(variant, color)} ${classes.footer}`;

const languageClassNames: MessageColorClassNames = {
  default: classes.language,
  green: `${classes.language} ${classes['language-green']}`,
  purple: `${classes.language} ${classes['language-purple']}`,
  custom: `${classes.language} ${classes['language-custom']}`,
};

export const getMessageMultilineCodeLanguageClassName = (
  variant: MessageVariant,
  color: string,
): string => {
  const className = languageClassNames[getMessageColorKind(color)];

  return variant === 'user'
    ? `${className} ${classes['language-user']}`
    : className;
};
