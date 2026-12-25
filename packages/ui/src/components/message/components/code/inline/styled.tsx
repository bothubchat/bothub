import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import type { MessageVariant } from '../../../types';
import { getMessageColorStyle } from '../../class-names';
import {
  getMessageInlineCodeClassName,
  messageInlineCodeClasses,
} from './class-names';

export interface MessageInlineCodeStyledProps {
  $messageVariant: MessageVariant;
  $messageColor: string;
}

/**
 * @deprecated Use `MessageInlineCode`. No rules of its own, the component id
 * is the class of every MessageInlineCode (see bold/styled.tsx).
 */
export const MessageInlineCodeStyled = styled(Typography)
  .attrs<MessageInlineCodeStyledProps>(
    ({ $messageVariant, $messageColor, style }) => ({
      variant: 'body-l-regular',
      component: 'code',
      className: getMessageInlineCodeClassName($messageVariant, $messageColor),
      style: getMessageColorStyle($messageColor, style),
    }),
  )
  .withConfig({ componentId: messageInlineCodeClasses.root })({});
