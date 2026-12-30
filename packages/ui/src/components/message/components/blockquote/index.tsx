import React from 'react';
import { useMessage } from '../../context';
import {
  getMessageColorKind,
  getMessageColorStyle,
  joinClassName,
} from '../class-names';
import { messageBlockquoteClassNames } from './class-names';

export type MessageBlockquoteProps = React.ComponentProps<'blockquote'>;

export const MessageBlockquote: React.FC<MessageBlockquoteProps> = ({
  className,
  style,
  ...props
}) => {
  const { color } = useMessage();

  return (
    <blockquote
      {...props}
      className={joinClassName(
        messageBlockquoteClassNames[getMessageColorKind(color)],
        className,
      )}
      style={getMessageColorStyle(color, style)}
    />
  );
};
