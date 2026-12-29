import React from 'react';
import type { MessageLinkStyled, MessageLinkStyledProps } from './styled';
import { useMessage } from '../../context';
import { renderMessageText } from '../text';
import { messageLinkClassNames } from './class-names';

export type MessageLinkProps = Omit<
  React.ComponentProps<typeof MessageLinkStyled>,
  keyof MessageLinkStyledProps
>;

export const MessageLink: React.FC<MessageLinkProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'a', messageLinkClassNames);
};

export * from './styled';
