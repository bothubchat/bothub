import { styled } from 'styled-components';
import { Button } from '@/ui/components/button';
import { messageImageButtonClasses as classes } from './class-names';

// MessageImageButton renders plain elements with the classes of
// `styles.module.scss`. The styled parts below add those classes and no
// rules of their own, their component ids are the classes (see
// bold/styled.tsx): the arrow buttons of Message are MessageImageButton
// wrappers with a `${MessageImageButtonZoneWrapper}` selector.

/** @deprecated Use `MessageImageButton`. */
export const MessageImageButtonStyled = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

/** The area of a MessageImageButton with `zone`. */
export const MessageImageButtonZoneWrapper = styled.div
  .attrs({ className: classes.zone })
  .withConfig({ componentId: classes.zone })({});

/** @deprecated Use `MessageImageButton`. */
export const MessageImageButtonContent = styled(Button)
  .attrs({ className: classes.content })
  .withConfig({ componentId: classes.content })({});
