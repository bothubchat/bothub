import React from 'react';
import classes from './styles.module.scss';

export interface ContainerProps extends React.ComponentPropsWithRef<'div'> {
  /** No width, margin or padding: the children's own layout. */
  disabled?: boolean;
  /** The element to render, like the styled component Container rendered. */
  as?: React.ElementType;
}

/**
 * The page content column: centered, at most 1370px wide, with the side
 * padding of the breakpoint. Styled with an SCSS module.
 */
export const Container = ({
  disabled = false,
  as: Component = 'div',
  className,
  ...props
}: ContainerProps) => {
  const classNames = disabled
    ? className
    : [classes.root, className].filter(Boolean).join(' ');

  return (
    <Component
      {...props}
      className={classNames}
    />
  );
};
