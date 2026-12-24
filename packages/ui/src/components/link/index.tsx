import React from 'react';
import classes from './styles.module.scss';
import { LinkAlign } from './types';

export interface LinkProps extends React.ComponentPropsWithRef<'a'> {
  align?: LinkAlign;
  fullWidth?: boolean;
}

// What a styled() wrapper passes on besides the link props: with
// `forwardedAs` it picks the element (a router link, say) as `as`, like it
// did when Link rendered a styled component. `theme` and `forwardedAs`
// never reached the DOM.
type LinkElementProps = Omit<LinkProps, 'align' | 'fullWidth'> & {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * A text link in the accent color. Styled with an SCSS module: the classes
 * come with the package CSS.
 */
export const Link: React.FC<LinkProps> = ({
  align = 'left',
  fullWidth = false,
  className,
  ...props
}) => {
  const { as: Component = 'a', ...elementProps }: LinkElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const classNames = [
    classes.root,
    classes[align],
    fullWidth && classes['full-width'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component
      {...elementProps}
      className={classNames}
    />
  );
};

export * from './types';
