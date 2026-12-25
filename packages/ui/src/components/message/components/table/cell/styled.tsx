import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import type { Theme } from '@/ui/theme';
import { getMessageColorStyle } from '../../class-names';
import {
  getMessageTableCellTextClassName,
  messageTableCellClasses as classes,
} from './class-names';

// MessageTableCell renders plain elements with the classes of
// `styles.module.scss`. The styled parts add those classes and no rules of
// their own, their component ids are the classes (see bold/styled.tsx).

/** @deprecated Use `MessageTableCell`. */
export const MessageTableCellStyled = styled.td
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `MessageTableCell` with `head`. */
export const MessageTableHeadCell = styled(MessageTableCellStyled)
  .attrs({ as: 'th', className: classes.head })
  .withConfig({ componentId: classes.head })({});

export interface MessageTableCellTextProps {
  $head: boolean;
  $messageColor: string;
}

/** @deprecated Use `MessageTableCell`. */
export const MessageTableCellText = styled(Typography)
  .attrs<MessageTableCellTextProps>(
    ({ $head, $messageColor, style, theme }) => ({
      variant: 'body-m-medium',
      className: getMessageTableCellTextClassName(
        $head,
        $messageColor,
        (theme as Theme).mode,
      ),
      style: getMessageColorStyle($messageColor, style),
    }),
  )
  .withConfig({ componentId: classes.text })({});
