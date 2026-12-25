import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { getMessageColorKind, getMessageColorStyle } from '../class-names';
import { messageBoldClasses, messageBoldClassNames } from './class-names';

export interface MessageBoldStyledProps {
  $messageColor: string;
}

/**
 * @deprecated Use `MessageBold`. No rules of its own, and its component id
 * is the class of every MessageBold, so `${MessageBoldStyled}` still selects
 * them. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const MessageBoldStyled = styled(Typography)
  .attrs<MessageBoldStyledProps>(({ $messageColor, style }) => ({
    className: messageBoldClassNames[getMessageColorKind($messageColor)],
    style: getMessageColorStyle($messageColor, style),
  }))
  .withConfig({ componentId: messageBoldClasses.root })({});
