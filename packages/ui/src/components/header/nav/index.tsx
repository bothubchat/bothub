import React from 'react';
import { useHeaderMenu } from '../menu/context';
import { useHeader } from '../context';
import { getHeaderNavClassName } from './class-names';

export type HeaderNavProps = React.ComponentPropsWithRef<'nav'> & {
  /** The element to render, like the styled component HeaderNav rendered. */
  as?: React.ElementType;
};

// What a styled() wrapper passes on besides the nav props: with
// `forwardedAs` it picks the element as `as`, like it did when HeaderNav
// rendered a styled component. `theme` and `forwardedAs` never reached the
// DOM.
type HeaderNavElementProps = Omit<HeaderNavProps, 'className'> & {
  forwardedAs?: unknown;
  theme?: unknown;
};

export const HeaderNav: React.FC<HeaderNavProps> = ({
  className,
  ...props
}) => {
  const { variant } = useHeader();
  const { isInMenu } = useHeaderMenu();
  const { as: Component = 'nav', ...elementProps }: HeaderNavElementProps =
    props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const classNames = getHeaderNavClassName(variant, isInMenu);

  return (
    <Component
      {...elementProps}
      className={className ? `${classNames} ${className}` : classNames}
    />
  );
};

export * from './styled';
export * from './dropdown';
export * from './link';
