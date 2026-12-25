import { styled } from 'styled-components';
import {
  getMessageImageButtonsContentClassName,
  messageImageButtonsClasses as classes,
} from './class-names';

/**
 * @deprecated Use `MessageImageButtons`. No rules of its own, the component
 * id is the class of every MessageImageButtons (see bold/styled.tsx).
 */
export const MessageImageButtonsStyled = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

export interface MessageImageButtonsContentProps {
  $column: boolean;
}

/** @deprecated Use `MessageImageButtons`. */
export const MessageImageButtonsContent = styled.div
  .attrs<MessageImageButtonsContentProps>(({ $column }) => ({
    className: getMessageImageButtonsContentClassName($column),
  }))
  .withConfig({ componentId: classes.content })({});
