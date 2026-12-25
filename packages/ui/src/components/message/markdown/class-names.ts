// The CSS of the message components first: the container overrides the
// margins of its first and last element, whichever renders them. Their
// modules, not the components: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/message/components/paragraph/styles.module.scss';
import '@/ui/components/message/components/blockquote/styles.module.scss';
import '@/ui/components/message/components/title/styles.module.scss';
import '@/ui/components/message/components/list/styles.module.scss';
import '@/ui/components/message/components/pre/styles.module.scss';
import '@/ui/components/message/components/code/multiline/styles.module.scss';
import type { ThemeMode } from '@/ui/theme';
import type { MessageVariant } from '../types';
import {
  getMessageColorKind,
  MessageColorClassNames,
} from '../components/class-names';
import classes from './styles.module.scss';

export { classes as messageMarkdownClasses };

/**
 * Classes of the markdown elements rendered as plain tags. Their styles are
 * rules of the markdown container (`styles.module.scss`) instead of a class
 * per variant and color of the message, or a component and a context
 * subscription per element. Not names of the module: apps know them
 * (nextjs-client gives `bh-md-title` to its own title of an essay).
 */
export const markdownClassNames = {
  paragraph: 'bh-md-p',
  bold: 'bh-md-b',
  italic: 'bh-md-i',
  strike: 'bh-md-del',
  blockquote: 'bh-md-quote',
  details: 'bh-md-details',
  summary: 'bh-md-summary',
  hr: 'bh-md-hr',
  pre: 'bh-md-pre',
  table: 'bh-md-table',
  tableContent: 'bh-md-table-content',
  tableCell: 'bh-md-cell',
  tableCellText: 'bh-md-cell-text',
  list: 'bh-md-list',
  listItem: 'bh-md-li',
  title: 'bh-md-title',
  link: 'bh-md-a',
} as const;

const colorClassNames: MessageColorClassNames = {
  default: `${classes.root} ${classes['selection-default']}`,
  green: `${classes.root} ${classes.colored} ${classes['selection-green']}`,
  purple: `${classes.root} ${classes.colored} ${classes['selection-purple']}`,
  custom: `${classes.root} ${classes.colored} ${classes['selection-custom']}`,
};

/** The classes of the container, which style the markdown elements in it. */
export const getMessageMarkdownClassName = (
  variant: MessageVariant,
  color: string,
  mode: ThemeMode,
): string => {
  const kind = getMessageColorKind(color);
  let className = colorClassNames[kind];
  if (kind === 'custom' && mode === 'light') {
    className += ` ${classes['selection-custom-light']}`;
  }
  if (variant === 'user') {
    className += ` ${classes.user}`;
  }

  return className;
};

const typingClassName = `${classes.line} ${classes.typing}`;
const typingColoredClassName = `${typingClassName} ${classes['typing-colored']}`;

/** The classes of the element around the blocks, with the typing cursor. */
export const getMessageMarkdownLineClassName = (
  typing: boolean,
  color: string,
): string => {
  if (!typing) {
    return classes.line;
  }
  return color === 'default' ? typingClassName : typingColoredClassName;
};
