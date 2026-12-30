import React from 'react';
import { Typography, TypographyComponent } from '@/ui/components/typography';
import { useMessage } from '../../context';
import { joinClassName } from '../class-names';
import type { MessageTextProps } from '../text';
import {
  getMessageParagraphClassName,
  getMessageParagraphStyle,
} from './class-names';

export type MessageParagraphProps = MessageTextProps & {
  wrap?: boolean;
  disableMargin?: boolean;
};

export const MessageParagraph: React.FC<MessageParagraphProps> = ({
  wrap = false,
  disableMargin = false,
  as,
  component = 'p',
  className,
  style,
  ...props
}) => {
  const { variant, color } = useMessage();

  return (
    <Typography
      variant="body-l-regular"
      {...props}
      component={(as ?? component) as TypographyComponent}
      className={joinClassName(
        getMessageParagraphClassName(variant, color, wrap, disableMargin),
        className,
      )}
      style={getMessageParagraphStyle(variant, color, style)}
    />
  );
};
