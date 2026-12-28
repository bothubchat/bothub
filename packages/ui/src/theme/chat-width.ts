import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import { useTheme } from './hook';

/** The custom property of the chat column's width. */
export const chatWidthProperty = '--bothub-chat-width';

// One object per width: Messages and InputMessage render often.
const styles = new Map<string, React.CSSProperties>();

/**
 * The inline style with `theme.dashboard.chat.containerWidth` for the feed
 * (Messages) and InputMessage. The only size of the theme an app overrides
 * (client narrows the column with a ThemeProvider around the chat), so
 * unlike the others it isn't a constant of the compiled CSS. Scaled like the
 * value in a styled component was.
 */
export const useChatWidthStyle = (): React.CSSProperties => {
  const width = useTheme().dashboard.chat.containerWidth;
  let style = styles.get(width);
  if (!style) {
    style = {
      [chatWidthProperty]: scaleValue('max-width', width),
    } as React.CSSProperties;
    styles.set(width, style);
  }
  return style;
};
