import {
  createMessageColorClassNames,
  getMessageColorKind,
  MessageColorClassNames,
} from '../class-names';
import type { MessageTitleVariant } from './types';
import classes from './styles.module.scss';

export { classes as messageTitleClasses };

const variantClassNames = (
  variant: MessageTitleVariant,
): MessageColorClassNames =>
  createMessageColorClassNames(
    `${classes.root} ${classes[variant]}`,
    classes.colored,
  );

const titleClassNames: Record<MessageTitleVariant, MessageColorClassNames> = {
  h1: variantClassNames('h1'),
  h2: variantClassNames('h2'),
  h3: variantClassNames('h3'),
  h4: variantClassNames('h4'),
  h5: variantClassNames('h5'),
  h6: variantClassNames('h6'),
};

export const getMessageTitleClassName = (
  variant: MessageTitleVariant,
  color: string,
): string => titleClassNames[variant][getMessageColorKind(color)];
