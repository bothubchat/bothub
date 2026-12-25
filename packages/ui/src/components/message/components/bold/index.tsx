import React from 'react';
import type { MessageBoldStyled, MessageBoldStyledProps } from './styled';
import { useMessage } from '../../context';
import { renderMessageText } from '../text';
import { messageBoldClassNames } from './class-names';

export type MessageBoldProps = Omit<
  React.ComponentProps<typeof MessageBoldStyled>,
  keyof MessageBoldStyledProps
>;

export const MessageBold: React.FC<MessageBoldProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'b', messageBoldClassNames);
};

export * from './styled';
