// The CSS of Typography first: an item is a Typography with classes that
// override its rules at the same specificity (see bold/class-names.ts).
import '@/ui/components/typography/styles.module.scss';
import type { MessageVariant } from '../../../types';
import {
  createMessageColorClassNames,
  getMessageColorKind,
  MessageColorClassNames,
} from '../../class-names';
import type { MessageListVariant } from '../types';
import classes from './styles.module.scss';

export { classes as messageListItemClasses };

const itemClassNames = (
  variant: MessageListVariant,
  user: boolean,
): MessageColorClassNames =>
  createMessageColorClassNames(
    `${user ? `${classes.root} ${classes.user}` : classes.root} ${classes[variant]}`,
    `${classes.colored} ${classes[`${variant}-colored`]}`,
  );

const assistantClassNames: Record<MessageListVariant, MessageColorClassNames> =
  {
    dot: itemClassNames('dot', false),
    number: itemClassNames('number', false),
  };
const userClassNames: Record<MessageListVariant, MessageColorClassNames> = {
  dot: itemClassNames('dot', true),
  number: itemClassNames('number', true),
};

export const getMessageListItemClassName = (
  variant: MessageListVariant,
  color: string,
  messageVariant?: MessageVariant,
): string =>
  (messageVariant === 'user' ? userClassNames : assistantClassNames)[variant][
    getMessageColorKind(color)
  ];
