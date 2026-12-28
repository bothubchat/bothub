import { styled } from 'styled-components';
import { Button } from '@/ui/components/button';
import classes from './styles.module.scss';

/**
 * A button under a message, in MessageButtons. A Button with fixed props and
 * a class of this module: its component id is that class
 * (`bh-message-button`), so `${MessageButton}` in a styled component selects
 * it. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const MessageButton = styled(Button)
  .attrs({
    size: 'small',
    variant: 'secondary',
    className: classes.root,
  })
  .withConfig({ componentId: classes.root })({});
