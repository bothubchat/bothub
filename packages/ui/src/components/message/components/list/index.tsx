import React from 'react';
import { MessageListVariant } from './types';
import { MessageListProvider } from './context';
import { getMessageListStyle, messageListClasses } from './class-names';

export interface MessageListProps extends React.PropsWithChildren {
  variant?: MessageListVariant;
  start?: number;
}

export const MessageList: React.FC<MessageListProps> = ({
  variant = 'dot',
  start,
  children,
}) => {
  const Component: React.ElementType = variant === 'number' ? 'ol' : 'ul';

  return (
    <MessageListProvider variant={variant}>
      <Component
        className={messageListClasses.root}
        style={getMessageListStyle(start)}
        start={start}
      >
        {children}
      </Component>
    </MessageListProvider>
  );
};

export * from './styled';
export * from './item';
