import React from 'react';
import { Button, ButtonProps } from '@/ui/components/button';
import { joinClassName } from '../../class-names';
import { messageImageButtonClasses as classes } from './class-names';

export type MessageImageButtonProps = ButtonProps &
  React.PropsWithChildren & {
    className?: string;
    zone?: boolean;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
  };

export const MessageImageButton: React.FC<MessageImageButtonProps> = ({
  className,
  zone = false,
  children,
  onClick,
  ...props
}) => {
  const contentNode = (
    <Button
      {...props}
      className={classes.content}
      onClick={onClick}
    >
      {children}
    </Button>
  );

  return (
    <div className={joinClassName(classes.root, className)}>
      {zone ? <div className={classes.zone}>{contentNode}</div> : contentNode}
    </div>
  );
};

export * from './styled';
export * from './list';
