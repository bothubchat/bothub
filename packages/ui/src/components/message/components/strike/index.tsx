import React from 'react';
import type { MessageStrikeStyled, MessageStrikeStyledProps } from './styled';
import { useMessage } from '../../context';
import { renderMessageText } from '../text';
import { messageStrikeClassNames } from './class-names';

export type MessageStrikeProps = Omit<
  React.ComponentProps<typeof MessageStrikeStyled>,
  keyof MessageStrikeStyledProps
>;

export const MessageStrike: React.FC<MessageStrikeProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'del', messageStrikeClassNames);
};

export * from './styled';
