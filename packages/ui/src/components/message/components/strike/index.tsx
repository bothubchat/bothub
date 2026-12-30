import React from 'react';
import { useMessage } from '../../context';
import { MessageTextProps, renderMessageText } from '../text';
import { messageStrikeClassNames } from './class-names';

export type MessageStrikeProps = MessageTextProps;

export const MessageStrike: React.FC<MessageStrikeProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'del', messageStrikeClassNames);
};
