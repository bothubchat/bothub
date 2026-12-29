import React from 'react';
import { useMessage } from '../../context';
import { joinClassName, takeElement } from '../class-names';
import { getMessageHrClassName } from './class-names';

export type MessageHrProps = React.ComponentProps<'hr'>;

export const MessageHr: React.FC<MessageHrProps> = ({
  className,
  ...props
}) => {
  const { color } = useMessage();
  const Component = takeElement(props, 'hr');

  return (
    <Component
      {...props}
      className={joinClassName(getMessageHrClassName(color), className)}
    />
  );
};

export * from './styled';
