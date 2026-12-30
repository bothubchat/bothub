import React, { useContext, useMemo } from 'react';
import { scaleValue } from '@/ui/styles/scale/static';

/** The custom property of the chat column's width. */
export const chatWidthProperty = '--bothub-chat-width';

const ChatWidthContext = React.createContext<React.CSSProperties | undefined>(
  undefined,
);

export interface ChatWidthProviderProps extends React.PropsWithChildren {
  /** A CSS length. Its `px` follow the scale, as in the CSS: `760px`. */
  width: string;
}

/**
 * The width of the chat column inside: the feed (Messages) and InputMessage.
 * Without it the column is `theme.dashboard.chat.containerWidth` wide.
 */
export const ChatWidthProvider: React.FC<ChatWidthProviderProps> = ({
  width,
  children,
}) => {
  const style = useMemo(
    () =>
      ({
        [chatWidthProperty]: scaleValue('max-width', width),
      }) as React.CSSProperties,
    [width],
  );

  return (
    <ChatWidthContext.Provider value={style}>
      {children}
    </ChatWidthContext.Provider>
  );
};

/** The inline style with the width of ChatWidthProvider, if there is one. */
export const useChatWidthStyle = (): React.CSSProperties | undefined =>
  useContext(ChatWidthContext);
