import type { MessageVariant } from '@/ui/components/message/types';
import { getMessageColorKind } from '../../../class-names';
import classes from './styles.module.scss';

export { classes as messageCodeCopyClasses };

export const getMessageCodeCopyClassName = (
  variant: MessageVariant,
  color: string,
  copied: boolean,
): string => {
  const colorClassName =
    variant === 'user' ? classes.user : classes[getMessageColorKind(color)];
  const className = `${classes.root} ${colorClassName}`;

  return copied ? `${className} ${classes.copied}` : className;
};
