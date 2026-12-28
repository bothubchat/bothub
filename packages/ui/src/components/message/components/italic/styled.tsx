import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { MessageColor } from '../../types';
import { getMessageColorKind, getMessageColorStyle } from '../class-names';
import { messageItalicClasses, messageItalicClassNames } from './class-names';

export interface MessageItalicStyledProps {
  $messageColor: MessageColor;
}

/**
 * @deprecated Use `MessageItalic`. No rules of its own, the component id is
 * the class of every MessageItalic (see bold/styled.tsx).
 */
export const MessageItalicStyled = styled(Typography)
  .attrs<MessageItalicStyledProps>(({ $messageColor, style }) => ({
    className: messageItalicClassNames[getMessageColorKind($messageColor)],
    style: getMessageColorStyle($messageColor, style),
  }))
  .withConfig({ componentId: messageItalicClasses.root })({});
