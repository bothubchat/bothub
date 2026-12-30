import React from 'react';
import { useMessage } from '../../context';
import { MessageTextProps, renderMessageText } from '../text';
import { messageLinkClassNames } from './class-names';

export type MessageLinkProps = MessageTextProps;

export const MessageLink: React.FC<MessageLinkProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'a', messageLinkClassNames);
};
