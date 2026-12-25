import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { MessageColor } from '../../types';
import { getMessageColorKind, getMessageColorStyle } from '../class-names';
import { messageStrikeClasses, messageStrikeClassNames } from './class-names';

export interface MessageStrikeStyledProps {
  $messageColor: MessageColor;
}

/**
 * @deprecated Use `MessageStrike`. No rules of its own, the component id is
 * the class of every MessageStrike (see bold/styled.tsx).
 */
export const MessageStrikeStyled = styled(Typography)
  .attrs<MessageStrikeStyledProps>(({ $messageColor, style }) => ({
    className: messageStrikeClassNames[getMessageColorKind($messageColor)],
    style: getMessageColorStyle($messageColor, style),
  }))
  .withConfig({ componentId: messageStrikeClasses.root })({});
