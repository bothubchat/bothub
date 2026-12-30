import React from 'react';
import classes from './styles.module.scss';

export interface PresetsProps extends React.ComponentProps<'div'> {
  endRef?: React.Ref<HTMLDivElement>;
}

/** A wrapping list of preset cards. Styled with an SCSS module. */
export const Presets: React.FC<PresetsProps> = ({
  children,
  endRef,
  className,
  ...props
}) => (
  <div
    {...props}
    className={className ? `${classes.root} ${className}` : classes.root}
  >
    <div className={classes.list}>{children}</div>
    <div
      ref={endRef}
      className={classes.end}
    />
  </div>
);
