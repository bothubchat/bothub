import React from 'react';
import {
  Typography,
  TypographyComponent,
  TypographyProps,
} from '@/ui/components/typography';
import {
  getMessageColorKind,
  getMessageColorStyle,
  joinClassName,
  MessageColorClassNames,
  takeElement,
} from './class-names';

/**
 * Renders a text of a message (bold, italic, a link…): a Typography
 * `body-l-regular` with the classes for the color of the message. A
 * function, not a component: these render for every token of an answer.
 */
export const renderMessageText = (
  { className, style, ...props }: TypographyProps,
  color: string,
  component: TypographyComponent,
  classNames: MessageColorClassNames,
): React.ReactElement => {
  // The element a styled() wrapper picks with `forwardedAs`.
  const element = takeElement(
    props,
    props.component ?? component,
  ) as TypographyComponent;

  return (
    <Typography
      variant="body-l-regular"
      {...props}
      component={element}
      className={joinClassName(
        classNames[getMessageColorKind(color)],
        className,
      )}
      style={getMessageColorStyle(color, style)}
    />
  );
};
