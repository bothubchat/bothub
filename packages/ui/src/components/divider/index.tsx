import React from 'react';
// The CSS of Typography first: the container colors its children, usually a
// Typography, at the same specificity. Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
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
