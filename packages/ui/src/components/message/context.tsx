import React, { useMemo } from 'react';
import {
  createSharedContext,
  useSharedContext,
} from '@/ui/utils/server-context';
import {
  MessageCodeCopyEventHandler,
  MessageColor,
  MessageContextCopyEventHandler,
  MessageVariant,
} from './types';

export interface MessageContextValue {
  variant: MessageVariant;
  color: MessageColor;
  typing: boolean;
  onCopy?: MessageContextCopyEventHandler;
  onCodeCopy?: MessageCodeCopyEventHandler;
}

export const MessageContext = createSharedContext<MessageContextValue>({
  variant: 'user',
  color: 'default',
  typing: false,
});

export const MessageProvider: React.FC<
  MessageContextValue & React.PropsWithChildren
> = ({ children, variant, color, typing, onCopy, onCodeCopy }) => {
  // Every markdown node reads this context, so a new value would rerender them all.
  const value = useMemo<MessageContextValue>(
    () => ({ variant, color, typing, onCopy, onCodeCopy }),
    [variant, color, typing, onCopy, onCodeCopy],
  );

  return (
    <MessageContext.Provider value={value}>{children}</MessageContext.Provider>
  );
};

export const useMessage = () => useSharedContext(MessageContext);

export const MessageConsumer = MessageContext.Consumer;
