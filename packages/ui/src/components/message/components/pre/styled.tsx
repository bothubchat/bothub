import React from 'react';
import { styled } from 'styled-components';
import classes from './styles.module.scss';

/**
 * The `pre` around a code block. A styled wrapper without rules of its own:
 * they are in the SCSS module, and the component id is its class (see
 * bold/styled.tsx).
 */
export const MessagePre = styled.pre
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

export type MessagePreProps = React.ComponentProps<typeof MessagePre>;
