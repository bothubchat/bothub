import React from 'react';
import { Typography, TypographyComponent } from '@/ui/components/typography';
import { useMessage } from '../../../context';
import { getMessageColorStyle, joinClassName } from '../../class-names';
import type { MessageTextProps } from '../../text';
import { getMessageInlineCodeClassName } from './class-names';

export type MessageInlineCodeProps = MessageTextProps;

export const MessageInlineCode: React.FC<MessageInlineCodeProps> = ({
  as = 'code',
  className,
  style,
  ...props
}) => {
  const { variant, color } = useMessage();

  return (
    <Typography
      {...props}
      variant="body-l-regular"
      component={as as TypographyComponent}
      className={joinClassName(
        getMessageInlineCodeClassName(variant, color),
        className,
      )}
      style={getMessageColorStyle(color, style)}
    />
  );
};
