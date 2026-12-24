import React from 'react';
import classes from './styles.module.scss';

export interface MainProps extends React.ComponentPropsWithRef<'main'> {
  /** The element to render, like `as` of the styled component Main was. */
  as?: React.ElementType;
}

/**
 * The page's main content: full width, not narrower than the smallest
 * supported screen. Styled with an SCSS module.
 */
export const Main = ({
  as: Component = 'main',
  className,
  ...props
}: MainProps) => (
  <Component
    {...props}
    className={className ? `${classes.root} ${className}` : classes.root}
  />
);
