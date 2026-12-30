import React, { useCallback } from 'react';
import { useTheme } from '@/ui/theme';
import { IconProvider } from '@/ui/components/icon';
import { useHeaderUserInfo } from '../context';
import { useHeader } from '../../context';
import classes from './styles.module.scss';

export interface HeaderUserInfoItemProps extends React.ComponentProps<'a'> {
  icon: React.ReactNode;
  /** The element to render: a router link, say. */
  as?: React.ElementType;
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

  return (
    <Component
      {...props}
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
