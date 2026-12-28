import { styled } from 'styled-components';
import { getMessageListStyle, messageListClasses } from './class-names';

export interface MessageListStyledProps {
  $start?: number;
}

/**
 * @deprecated Use `MessageList`. No rules of its own, the component id is the
 * class of every MessageList (see bold/styled.tsx).
 */
export const MessageListStyled = styled.ul
  .attrs<MessageListStyledProps>(({ $start, style }) => ({
    className: messageListClasses.root,
    style: getMessageListStyle($start, style),
  }))
  .withConfig({ componentId: messageListClasses.root })({});
