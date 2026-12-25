import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { MessageColor } from '../../types';
import { getMessageColorKind, getMessageColorStyle } from '../class-names';
import { messageLinkClasses, messageLinkClassNames } from './class-names';

export interface MessageLinkStyledProps {
  $messageColor: MessageColor;
}

/**
 * @deprecated Use `MessageLink`. No rules of its own, the component id is
 * the class of every MessageLink (see bold/styled.tsx).
 */
export const MessageLinkStyled = styled(Typography)
  .attrs<MessageLinkStyledProps>(({ $messageColor, style }) => ({
    className: messageLinkClassNames[getMessageColorKind($messageColor)],
    style: getMessageColorStyle($messageColor, style),
  }))
  .withConfig({ componentId: messageLinkClasses.root })({});
