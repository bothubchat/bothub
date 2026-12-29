import React, { useCallback } from 'react';
import { useHeaderMenu } from '../../menu/context';
import { useHeader } from '../../context';
import { getHeaderNavLinkClassName, headerNavLinkClasses } from './class-names';

export type HeaderNavLinkProps = React.ComponentPropsWithRef<'a'> & {
  as?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  to?: string;
  active?: boolean;
  icon?: React.ReactNode;
};

// Not reaching the DOM, as when HeaderNavLink rendered a styled component.
type HeaderNavLinkElementProps = Omit<
  HeaderNavLinkProps,
  'as' | 'to' | 'icon' | 'active' | 'children' | 'className'
> & {
  forwardedAs?: unknown;
  theme?: unknown;
};

export const HeaderNavLink: React.FC<HeaderNavLinkProps> = ({
  as,
  to,
  icon,
  active = false,
  className,
  children,
  ...props
}) => {
  const { variant, setIsMenuOpen } = useHeader();
  const { isInMenu } = useHeaderMenu();

  const { onClick } = props;
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      setIsMenuOpen(false);
    },
    [onClick, setIsMenuOpen],
  );

  const elementProps: HeaderNavLinkElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const Component: React.ElementType = as ?? 'a';
  const classNames = getHeaderNavLinkClassName(variant, isInMenu, active);

  return (
    <Component
      {...elementProps}
      to={to}
      className={className ? `${classNames} ${className}` : classNames}
      onClick={handleClick}
    >
      {icon && <div className={headerNavLinkClasses.icon}>{icon}</div>}
      {children}
    </Component>
  );
};
