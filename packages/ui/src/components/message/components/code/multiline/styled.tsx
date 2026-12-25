import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import type { MessageVariant } from '../../../types';
import { getMessageColorStyle } from '../../class-names';
import {
  getMessageMultilineCodeHeadClassName,
  getMessageMultilineCodeLanguageClassName,
  messageMultilineCodeClasses as classes,
} from './class-names';

// MessageMultilineCode renders plain elements with the classes of
// `styles.module.scss`. The styled parts below add those classes and no
// rules of their own, and their component ids are the classes, so
// `${MessageMultilineCodeStyled}` in a styled component (client's file view)
// selects every code block. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the ids.

/** The card of a code block. */
export const MessageMultilineCodeStyled = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

export interface MessageMultilineCodeHeadProps {
  $messageVariant: MessageVariant;
  $messageColor: string;
}

/** @deprecated Use `MessageMultilineCode`. */
export const MessageMultilineCodeHead = styled.div
  .attrs<MessageMultilineCodeHeadProps>(
    ({ $messageVariant, $messageColor }) => ({
      className: getMessageMultilineCodeHeadClassName(
        $messageVariant,
        $messageColor,
      ),
    }),
  )
  .withConfig({ componentId: classes.head })({});

/** @deprecated Use `MessageMultilineCode`. */
export const MessageMultilineCodeFooter = styled(MessageMultilineCodeHead)
  .attrs({ className: classes.footer })
  .withConfig({ componentId: classes.footer })({});

export interface MessageMultilineCodeLanguageProps {
  $messageVariant: MessageVariant;
  $messageColor: string;
}

/** @deprecated Use `MessageMultilineCode`. */
export const MessageMultilineCodeLanguage = styled(Typography)
  .attrs<MessageMultilineCodeLanguageProps>(
    ({ $messageVariant, $messageColor, style }) => ({
      variant: 'body-l-medium',
      className: getMessageMultilineCodeLanguageClassName(
        $messageVariant,
        $messageColor,
      ),
      style: getMessageColorStyle($messageColor, style),
    }),
  )
  .withConfig({ componentId: classes.language })({});

/** The code between the rows of a code block. */
export const MessageMultilineCodeBody = styled.div
  .attrs({ className: classes.body })
  .withConfig({ componentId: classes.body })({});
