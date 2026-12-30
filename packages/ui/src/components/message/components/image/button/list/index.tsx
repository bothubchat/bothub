import React from 'react';
import { joinClassName } from '../../../class-names';
import { useMessageImage } from '../../context';
import {
  getMessageImageButtonsContentClassName,
  messageImageButtonsClasses,
} from './class-names';

export type MessageImageButtonsProps = React.ComponentProps<'div'>;

export const MessageImageButtons: React.FC<MessageImageButtonsProps> = ({
  className,
  children,
  ...props
}) => {
  const { width } = useMessageImage();

  return (
    <div
      {...props}
      className={joinClassName(messageImageButtonsClasses.root, className)}
    >
      <div
        className={getMessageImageButtonsContentClassName(
          width ? width < 200 : true,
        )}
      >
        {children}
      </div>
    </div>
  );
};
