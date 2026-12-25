import React, { useCallback } from 'react';
import type { ExecutionProps as StyledProps } from 'styled-components';
import { useTheme } from '@/ui/theme';
import { IconProvider } from '@/ui/components/icon';
import { useHeaderUserInfo } from '../context';
import { useHeader } from '../../context';
import classes from './styles.module.scss';

export interface HeaderUserInfoItemProps
  extends React.ComponentProps<'a'>,
    StyledProps {
  icon: React.ReactNode;
  to?: string;
}

export const HeaderUserInfoItem: React.FC<HeaderUserInfoItemProps> = ({
  icon,
  to,
  children,
  className,
  as: Component = 'a',
  ...props
}) => {
  const theme = useTheme();
  const { setIsMenuOpen } = useHeader();
  const { setIsOpen } = useHeaderUserInfo();

  const { onClick } = props;
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      setIsOpen(false);
      setIsMenuOpen(false);
    },
    [onClick, setIsOpen, setIsMenuOpen],
  );

  // `as` picks the element (a router link), as it did when the item was a
  // styled component; `forwardedAs` and `theme` never reached the DOM.
  const elementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      to={to}
      className={className ? `${classes.root} ${className}` : classes.root}
      onClick={handleClick}
    >
      <span className={classes.content}>
        <IconProvider
          size={18}
          fill={theme.colors.base.white}
        >
          {icon}
        </IconProvider>
        {children}
      </span>
    </Component>
  );
};
