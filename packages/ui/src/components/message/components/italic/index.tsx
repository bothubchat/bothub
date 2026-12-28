import React from 'react';
import type { MessageItalicStyled, MessageItalicStyledProps } from './styled';
import { useMessage } from '../../context';
import { renderMessageText } from '../text';
import { messageItalicClassNames } from './class-names';

export type MessageItalicProps = Omit<
  React.ComponentProps<typeof MessageItalicStyled>,
  keyof MessageItalicStyledProps
>;

export const MessageItalic: React.FC<MessageItalicProps> = (props) => {
  const { color } = useMessage();

  return renderMessageText(props, color, 'i', messageItalicClassNames);
};

export * from './styled';
