import { styled } from 'styled-components';
import { getMessageColorKind, getMessageColorStyle } from '../class-names';
import { messageCiteClasses, messageCiteClassNames } from './class-names';

export interface MessageCiteStyledProps {
  $messageColor: string;
}

/**
 * @deprecated Use `MessageCite`. No rules of its own, the component id is the
 * class of every MessageCite (see bold/styled.tsx).
 */
export const MessageCiteStyled = styled.cite
  .attrs<MessageCiteStyledProps>(({ $messageColor, style }) => ({
    className: messageCiteClassNames[getMessageColorKind($messageColor)],
    style: getMessageColorStyle($messageColor, style),
  }))
  .withConfig({ componentId: messageCiteClasses.root })({});
