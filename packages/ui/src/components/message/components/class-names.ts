import type React from 'react';
import classes from './styles.module.scss';

/** Custom properties the parts of a message set inline. */
export const messageProperties = {
  /** The color of a message that isn't one of the named ones. */
  color: '--bothub-message-color',
} as const;

/** `custom`: any other CSS color, set inline as `messageProperties.color`. */
export type MessageColorKind = 'default' | 'green' | 'purple' | 'custom';

export type MessageColorClassNames = Readonly<Record<MessageColorKind, string>>;

export const getMessageColorKind = (color: string): MessageColorKind => {
  switch (color) {
    case 'default':
    case 'green':
    case 'purple':
      return color;
    default:
      return 'custom';
  }
};

const selectionClassNames: MessageColorClassNames = {
  default: classes['selection-default'],
  green: classes['selection-green'],
  purple: classes['selection-purple'],
  custom: classes['selection-custom'],
};

/**
 * The classes of a component in a message of each color: its own ones,
 * `colored` in a message of any color but the default one, and the colors of
 * the selected text. Built once per component, a render only looks them up.
 */
export const createMessageColorClassNames = (
  own: string,
  colored?: string,
): MessageColorClassNames => {
  const ownColored = colored ? `${own} ${colored}` : own;

  return {
    default: `${own} ${selectionClassNames.default}`,
    green: `${ownColored} ${selectionClassNames.green}`,
    purple: `${ownColored} ${selectionClassNames.purple}`,
    custom: `${ownColored} ${selectionClassNames.custom}`,
  };
};

// The elements of a message share its color: the last style is kept, so that
// they get the same object on every render.
let lastColorStyle: { color: string; style: React.CSSProperties } | undefined;

/** The inline style of an element in a message of the color: `style` and, for a color without a class, the color itself. */
export const getMessageColorStyle = (
  color: string,
  style?: React.CSSProperties,
): React.CSSProperties | undefined => {
  if (getMessageColorKind(color) !== 'custom') {
    return style;
  }
  if (lastColorStyle?.color !== color) {
    lastColorStyle = {
      color,
      style: { [messageProperties.color]: color } as React.CSSProperties,
    };
  }

  return style ? { ...lastColorStyle.style, ...style } : lastColorStyle.style;
};

export const joinClassName = (own: string, className?: string): string =>
  className ? `${own} ${className}` : own;

// What a styled() wrapper may pass on besides the props of a component: with
// `forwardedAs` it picks the element as `as`. `forwardedAs` and `theme` never
// reached the DOM.
interface StyledComponentProps {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
}

/**
 * Removes the props of styled-components from `props`, the rest of a
 * render's props (a new object), and returns the element to render.
 */
export const takeElement = (
  props: object,
  element: React.ElementType,
): React.ElementType => {
  const styledProps = props as StyledComponentProps;
  const { as = element } = styledProps;
  delete styledProps.as;
  delete styledProps.forwardedAs;
  delete styledProps.theme;

  return as;
};
