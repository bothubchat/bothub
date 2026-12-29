import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { MessageListVariant } from '../types';
import type { MessageVariant } from '../../../types';
import { getMessageColorStyle } from '../../class-names';
import {
  getMessageListItemClassName,
  messageListItemClasses,
} from './class-names';

export interface MessageListItemStyledProps {
  $variant: MessageListVariant;
  $messageColor: string;
  /** Чьё сообщение: от него цвет и интервал текста, как у абзаца */
  $messageVariant?: MessageVariant;
}

/**
 * @deprecated Use `MessageListItem`. No rules of its own, the component id is
 * the class of every MessageListItem (see bold/styled.tsx).
 */
export const MessageListItemStyled = styled(Typography)
  .attrs<MessageListItemStyledProps>(
    ({ $variant, $messageColor, $messageVariant, style }) => ({
      component: 'li',
      variant: 'body-l-regular',
      className: getMessageListItemClassName(
        $variant,
        $messageColor,
        $messageVariant,
      ),
      style: getMessageColorStyle($messageColor, style),
    }),
  )
  .withConfig({ componentId: messageListItemClasses.root })({});
