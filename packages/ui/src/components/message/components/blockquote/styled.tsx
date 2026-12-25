import { styled } from 'styled-components';
import { MessageColor } from '../../types';
import { getMessageColorKind, getMessageColorStyle } from '../class-names';
import {
  messageBlockquoteClasses,
  messageBlockquoteClassNames,
} from './class-names';

export interface MessageBlockquoteStyledProps {
  $messageColor: MessageColor;
}

/**
 * @deprecated Use `MessageBlockquote`. No rules of its own, the component id
 * is the class of every MessageBlockquote (see bold/styled.tsx).
 */
export const MessageBlockquoteStyled = styled.blockquote
  .attrs<MessageBlockquoteStyledProps>(({ $messageColor, style }) => ({
    className: messageBlockquoteClassNames[getMessageColorKind($messageColor)],
    style: getMessageColorStyle($messageColor, style),
  }))
  .withConfig({ componentId: messageBlockquoteClasses.root })({});
