import React from 'react';
import { Typography, TypographyComponent } from '@/ui/components/typography';
import {
  getMessageColorKind,
  getMessageColorStyle,
  joinClassName,
  MessageColorClassNames,
} from './class-names';

export type MessageTextProps = React.ComponentProps<typeof Typography> & {
  /** The element to render, before `component`. */
  as?: React.ElementType;
};

/**
 * Renders a text of a message (bold, italic, a link…): a Typography
 * `body-l-regular` with the classes for the color of the message. A
 * function, not a component: these render for every token of an answer.
 */
export const renderMessageText = (
  { as, className, style, ...props }: MessageTextProps,
  color: string,
  component: TypographyComponent,
  classNames: MessageColorClassNames,
): React.ReactElement => (
  <Typography
    variant="body-l-regular"
    {...props}
    component={(as ?? props.component ?? component) as TypographyComponent}
    className={joinClassName(classNames[getMessageColorKind(color)], className)}
    style={getMessageColorStyle(color, style)}
  />
);
