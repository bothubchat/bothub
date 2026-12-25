import React from 'react';
import classes from './styles.module.scss';

export interface PresetsProps extends React.ComponentProps<'div'> {
  endRef?: React.Ref<HTMLDivElement>;
}

// What a styled() wrapper passes on besides the div props: with
// `forwardedAs` it picks the element as `as`, like it did when Presets
// rendered a styled component; `theme` never reached the DOM.
type PresetsRootProps = React.ComponentProps<'div'> & {
  as?: React.ElementType;
  theme?: unknown;
};

/** A wrapping list of preset cards. Styled with an SCSS module. */
export const Presets: React.FC<PresetsProps> = ({
  children,
  endRef,
  className,
  ...props
}) => {
  const { as: Component = 'div', ...rootProps }: PresetsRootProps = props;
  delete rootProps.theme;

  return (
    <Component
      {...rootProps}
      className={className ? `${classes.root} ${className}` : classes.root}
    >
      <div className={classes.list}>{children}</div>
      <div
        ref={endRef}
        className={classes.end}
      />
    </Component>
  );
};
