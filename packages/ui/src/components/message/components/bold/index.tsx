import React from 'react';
import { useMessage } from '../../context';
import { MessageTextProps, renderMessageText } from '../text';
import { messageBoldClassNames } from './class-names';

export type MessageBoldProps = MessageTextProps;

export const MessageBold: React.FC<MessageBoldProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'b', messageBoldClassNames);
};
