import React from 'react';
import {
  Typography,
  TypographyComponent,
  TypographyProps,
} from '@/ui/components/typography';
import type {
  MessageInlineCodeStyled,
  MessageInlineCodeStyledProps,
} from './styled';
import { useMessage } from '../../../context';
import {
  getMessageColorStyle,
  joinClassName,
  takeElement,
} from '../../class-names';
import { getMessageInlineCodeClassName } from './class-names';

export type MessageInlineCodeProps = Omit<
  React.ComponentProps<typeof MessageInlineCodeStyled>,
  keyof MessageInlineCodeStyledProps
>;

export const MessageInlineCode: React.FC<MessageInlineCodeProps> = ({
  className,
  style,
  ...props
}) => {
  const { variant, color } = useMessage();
  const elementProps: TypographyProps = props;
  const element = takeElement(elementProps, 'code') as TypographyComponent;

  return (
    <Typography
      {...elementProps}
      variant="body-l-regular"
      component={element}
      className={joinClassName(
        getMessageInlineCodeClassName(variant, color),
        className,
      )}
      style={getMessageColorStyle(color, style)}
    />
  );
};

export * from './styled';
