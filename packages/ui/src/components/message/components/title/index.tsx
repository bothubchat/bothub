import React from 'react';
import { MessageTitleVariant } from './types';
import { useMessage } from '../../context';
import { getMessageColorStyle } from '../class-names';
import { getMessageTitleClassName } from './class-names';

export interface MessageTitleProps extends React.PropsWithChildren {
  variant: MessageTitleVariant;
}

export const MessageTitle: React.FC<MessageTitleProps> = ({
  variant: Component,
  children,
}) => {
  const { color } = useMessage();

  return (
    <Component
      className={getMessageTitleClassName(Component, color)}
      style={getMessageColorStyle(color)}
    >
      {children}
    </Component>
  );
};

export * from './types';
export * from './styled';
