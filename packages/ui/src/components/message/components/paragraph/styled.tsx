import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import type { MessageVariant } from '../../types';
import {
  getMessageParagraphClassName,
  getMessageParagraphStyle,
  messageParagraphClasses,
} from './class-names';

export interface MessageParagraphStyledProps {
  $variant: MessageVariant;
  $color: string;
  $wrap: boolean;
  $disableMargin: boolean;
}

/**
 * @deprecated Use `MessageParagraph`. No rules of its own, the component id
 * is the class of every MessageParagraph (see bold/styled.tsx).
 */
export const MessageParagraphStyled = styled(Typography)
  .attrs<MessageParagraphStyledProps>(
    ({ $variant, $color, $wrap, $disableMargin, style }) => ({
      className: getMessageParagraphClassName(
        $variant,
        $color,
        $wrap,
        $disableMargin,
      ),
      style: getMessageParagraphStyle($variant, $color, style),
    }),
  )
  .withConfig({ componentId: messageParagraphClasses.root })({});
