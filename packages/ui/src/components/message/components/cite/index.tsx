import React from 'react';
import { useMessage } from '../../context';
import {
  getMessageColorKind,
  getMessageColorStyle,
  joinClassName,
  takeElement,
} from '../class-names';
import type { MessageCiteStyled, MessageCiteStyledProps } from './styled';
import { messageCiteClassNames } from './class-names';

export type MessageCiteProps = Omit<
  React.ComponentProps<typeof MessageCiteStyled>,
  keyof MessageCiteStyledProps
>;

export const MessageCite: React.FC<MessageCiteProps> = ({
  className,
  style,
  ...props
}) => {
  const { color } = useMessage();
  const Component = takeElement(props, 'cite');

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

export * from './styled';
