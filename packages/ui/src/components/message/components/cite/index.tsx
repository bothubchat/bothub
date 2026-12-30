import React from 'react';
import { useMessage } from '../../context';
import {
  getMessageColorKind,
  getMessageColorStyle,
  joinClassName,
} from '../class-names';
import { messageCiteClassNames } from './class-names';

export interface MessageCiteProps extends React.ComponentProps<'cite'> {
  /** The element to render. */
  as?: React.ElementType;
}

export const MessageCite: React.FC<MessageCiteProps> = ({
  as: Component = 'cite',
  className,
  style,
  ...props
}) => {
  const { color } = useMessage();

  return (
    <Component
      {...props}
      className={joinClassName(
        messageCiteClassNames[getMessageColorKind(color)],
        className,
      )}
      style={getMessageColorStyle(color, style)}
    />
  );
};
