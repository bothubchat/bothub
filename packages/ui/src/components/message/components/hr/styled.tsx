import { styled } from 'styled-components';
import { MessageColor } from '../../types';
import { getMessageHrClassName, messageHrClasses } from './class-names';

export interface MessageHrStyledProps {
  $messageColor: MessageColor;
}

/**
 * @deprecated Use `MessageHr`. No rules of its own, the component id is the
 * class of every MessageHr (see bold/styled.tsx).
 */
export const MessageHrStyled = styled.hr
  .attrs<MessageHrStyledProps>(({ $messageColor }) => ({
    className: getMessageHrClassName($messageColor),
  }))
  .withConfig({ componentId: messageHrClasses.root })({});
