import React from 'react';
import { useMessage } from '../../context';
import { joinClassName } from '../class-names';
import { getMessageHrClassName } from './class-names';

export type MessageHrProps = React.ComponentProps<'hr'>;

export const MessageHr: React.FC<MessageHrProps> = ({
  className,
  ...props
}) => {
  const { color } = useMessage();

  return (
    <hr
      {...props}
      className={joinClassName(getMessageHrClassName(color), className)}
    />
  );
};
