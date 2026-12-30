import React from 'react';
import { useMessage } from '../../context';
import { MessageTextProps, renderMessageText } from '../text';
import { messageItalicClassNames } from './class-names';

export type MessageItalicProps = MessageTextProps;

export const MessageItalic: React.FC<MessageItalicProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'i', messageItalicClassNames);
};
