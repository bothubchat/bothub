import React from 'react';
import classes from './styles.module.scss';
import { LinkAlign } from './types';

export interface LinkProps extends React.ComponentPropsWithRef<'a'> {
  align?: LinkAlign;
  fullWidth?: boolean;
}

// `as` changes the element (a router link, say); it isn't in the public props.
type LinkElementProps = Omit<LinkProps, 'align' | 'fullWidth'> & {
  as?: React.ElementType;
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
