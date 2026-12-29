import React from 'react';
import { Badge } from '@/ui/components/badge';
import classes from './styles.module.scss';

export type ActionMessageProps = React.ComponentProps<'div'>;

// Rendered by a styled() wrapper with `forwardedAs`, like the styled
// component it replaces.
type ActionMessageElementProps = ActionMessageProps & {
  as?: React.ElementType;
};

/** A badge centered in the message list: an action such as a reset context. */
export const ActionMessage: React.FC<ActionMessageProps> = ({
  children,
  className,
  ...props
}) => {
  const { as: Component = 'div', ...elementProps }: ActionMessageElementProps =
    props;

  return (
    <Component
      {...elementProps}
      className={className ? `${classes.root} ${className}` : classes.root}
    >
      <div>
        <Badge>{children}</Badge>
      </div>
    </Component>
  );
};
