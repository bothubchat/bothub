import React from 'react';
import { Typography, TypographyProps } from '@/ui/components/typography';
import { useMessageList } from '../context';
import { useMessage } from '../../../context';
import { getMessageColorStyle, joinClassName } from '../../class-names';
import { getMessageListItemClassName } from './class-names';

export type MessageListItemProps = React.ComponentProps<'li'>;

export const MessageListItem: React.FC<MessageListItemProps> = ({
  className,
  style,
  ...props
}) => {
  const { color, variant: messageVariant } = useMessage();
  const { variant } = useMessageList();

  return (
    <Typography
      {...(props as TypographyProps)}
      component="li"
      variant="body-l-regular"
      className={joinClassName(
        getMessageListItemClassName(variant, color, messageVariant),
        className,
      )}
      style={getMessageColorStyle(color, style)}
      ref={null}
    />
  );
};

export * from './styled';
