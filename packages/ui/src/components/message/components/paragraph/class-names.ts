// The CSS of Typography first: a paragraph is a Typography with classes that
// override its rules at the same specificity (see bold/class-names.ts).
import '@/ui/components/typography/styles.module.scss';
import type React from 'react';
import type { MessageVariant } from '../../types';
import {
  createMessageColorClassNames,
  getMessageColorKind,
  getMessageColorStyle,
} from '../class-names';
import classes from './styles.module.scss';

export { classes as messageParagraphClasses };

const userClassName = `${classes.root} ${classes.user}`;
const assistantClassNames = createMessageColorClassNames(classes.root);

export const getMessageParagraphClassName = (
  variant: MessageVariant,
  color: string,
  wrap: boolean,
  disableMargin: boolean,
): string => {
  let className =
    variant === 'user'
      ? userClassName
      : assistantClassNames[getMessageColorKind(color)];
  if (!disableMargin) {
    className += ` ${classes.margin}`;
  }
  if (wrap) {
    className += ` ${classes.wrap}`;
  }

  return className;
};

/** Only the selected text of an answer has the color of the message. */
export const getMessageParagraphStyle = (
  variant: MessageVariant,
  color: string,
  style?: React.CSSProperties,
): React.CSSProperties | undefined =>
  variant === 'user' ? style : getMessageColorStyle(color, style);
