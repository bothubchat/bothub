import { styled } from 'styled-components';
import { MessageTitleVariant } from './types';
import type { MessageVariant } from '../../types';
import { getMessageColorStyle } from '../class-names';
import { getMessageTitleClassName, messageTitleClasses } from './class-names';

export interface MessageTitleStyledProps {
  $variant: MessageTitleVariant;
  $messageVariant: MessageVariant;
  $messageColor: string;
}

/**
 * @deprecated Use `MessageTitle`. No rules of its own, the component id is
 * the class of every MessageTitle (see bold/styled.tsx).
 */
export const MessageTitleStyled = styled.span
  .attrs<MessageTitleStyledProps>(({ $variant, $messageColor, style }) => ({
    className: getMessageTitleClassName($variant, $messageColor),
    style: getMessageColorStyle($messageColor, style),
  }))
  .withConfig({ componentId: messageTitleClasses.root })({});
