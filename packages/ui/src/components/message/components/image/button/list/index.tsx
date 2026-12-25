import React from 'react';
import { joinClassName, takeElement } from '../../../class-names';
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
  const Component = takeElement(props, 'div');

  return (
    <Component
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
    </Component>
  );
};

export * from './styled';
