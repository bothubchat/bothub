import React, { useCallback } from 'react';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { useMenuDropdown } from '../../context';
import classes from './styles.module.scss';

export type MenuDropdownNavLinkProps = React.ComponentProps<'a'> & {
  as?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  to?: string;
  active?: boolean;
  icon?: React.ReactNode;
};

// What a styled() wrapper may pass on besides the link props: its
// `forwardedAs` arrives as `as`, which picks the element as before. `theme`
// and `forwardedAs` never reached the DOM.
type StyledComponentProps = {
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * A link of a MenuDropdownNav that closes the dropdown. Rendered as `as`
 * (a router link) with `to`, or as an anchor. Styled with an SCSS module.
 */
export const MenuDropdownNavLink: React.FC<MenuDropdownNavLinkProps> = ({
  as: Component = 'a',
  to,
  icon,
  active = false,
  children,
  className,
  ...props
}) => {
  const { setIsOpen } = useMenuDropdown();

  const { onClick } = props;
  const handleClick = useCallback<React.MouseEventHandler<HTMLAnchorElement>>(
    (event) => {
      setIsOpen(false);

      onClick?.(event);
    },
    [onClick, setIsOpen],
  );

  const linkProps: typeof props & StyledComponentProps = { ...props };
  delete linkProps.forwardedAs;
  delete linkProps.theme;
  const classNames = active
    ? classes.root
    : `${classes.root} ${classes.inactive}`;

  return (
    <Component
      {...linkProps}
      className={className ? `${classNames} ${className}` : classNames}
      to={to}
      onClick={handleClick}
    >
      <IconProvider size={34}>{icon}</IconProvider>
      <Typography variant="body-m-medium">{children}</Typography>
    </Component>
  );
};
