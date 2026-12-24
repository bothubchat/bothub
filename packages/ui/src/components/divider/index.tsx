import React from 'react';
import classes from './styles.module.scss';

export type DividerProps = React.ComponentPropsWithoutRef<'div'>;

// Rendered by a styled() wrapper with `forwardedAs`, like the styled
// component it replaces.
type DividerElementProps = DividerProps & { as?: React.ElementType };

const DividerLine = ({
  as: Component = 'div',
  className,
  ...props
}: DividerElementProps) => (
  <Component
    {...props}
    className={className ? `${classes.root} ${className}` : classes.root}
  />
);

export const Divider = ({ children, ...props }: DividerProps) => {
  if (children) {
    return (
      <div className={classes.container}>
        <DividerLine {...props} />
        {children}
        <DividerLine {...props} />
      </div>
    );
  }

  return <DividerLine {...props} />;
};
