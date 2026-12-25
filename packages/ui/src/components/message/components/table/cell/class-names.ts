// The CSS of Typography first: the text of a cell is a Typography with a
// class that overrides its color at the same specificity (see
// bold/class-names.ts).
import '@/ui/components/typography/styles.module.scss';
import type { ThemeMode } from '@/ui/theme';
import { getMessageColorKind, MessageColorClassNames } from '../../class-names';
import classes from './styles.module.scss';

export { classes as messageTableCellClasses };

export const messageTableHeadCellClassName = `${classes.root} ${classes.head}`;

const textClassNames: MessageColorClassNames = {
  default: classes['text-default'],
  green: classes['text-green'],
  purple: classes['text-purple'],
  custom: classes['text-custom'],
};

export const getMessageTableCellTextClassName = (
  head: boolean,
  color: string,
  mode: ThemeMode,
): string => {
  const kind = getMessageColorKind(color);
  const className =
    kind === 'custom' && mode === 'light'
      ? `${classes.text} ${classes['text-custom-light']}`
      : `${classes.text} ${textClassNames[kind]}`;

  return head ? `${className} ${classes['text-head']}` : className;
};
