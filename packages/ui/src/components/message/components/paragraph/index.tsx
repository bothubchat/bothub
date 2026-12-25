import React from 'react';
import {
  Typography,
  TypographyComponent,
  TypographyProps,
} from '@/ui/components/typography';
import type {
  MessageParagraphStyled,
  MessageParagraphStyledProps,
} from './styled';
import { useMessage } from '../../context';
import { joinClassName, takeElement } from '../class-names';
import {
  getMessageParagraphClassName,
  getMessageParagraphStyle,
} from './class-names';

export type MessageParagraphProps = Omit<
  React.ComponentProps<typeof MessageParagraphStyled>,
  keyof MessageParagraphStyledProps
> & {
  wrap?: boolean;
  disableMargin?: boolean;
};

export const MessageParagraph: React.FC<MessageParagraphProps> = ({
  wrap = false,
  disableMargin = false,
  className,
  style,
  ...props
}) => {
  const { variant, color } = useMessage();
  const elementProps: TypographyProps = props;
  const element = takeElement(
    elementProps,
    elementProps.component ?? 'p',
  ) as TypographyComponent;

  return (
    <Typography
      variant="body-l-regular"
      {...elementProps}
      component={element}
      className={joinClassName(
        getMessageParagraphClassName(variant, color, wrap, disableMargin),
        className,
      )}
      style={getMessageParagraphStyle(variant, color, style)}
    />
  );
};

export * from './styled';
