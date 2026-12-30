import React from 'react';
import { useHeaderMenu } from '../menu/context';
import { useHeader } from '../context';
import { getHeaderNavClassName } from './class-names';

export type HeaderNavProps = React.ComponentPropsWithRef<'nav'> & {
  /** The element to render. */
  as?: React.ElementType;
};

export const HeaderNav: React.FC<HeaderNavProps> = ({
  className,
  as: Component = 'nav',
  ...props
}) => {
  const { variant } = useHeader();
  const { isInMenu } = useHeaderMenu();
  const classNames = getHeaderNavClassName(variant, isInMenu);

  return (
    <Component
      {...props}
      className={className ? `${classNames} ${className}` : classNames}
    />
  );
};

export * from './dropdown';
export * from './link';
