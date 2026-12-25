import React from 'react';
import { menuDropdownClasses as classes } from '../class-names';

export type MenuDropdownNavProps = React.ComponentProps<'nav'>;

/** A column of MenuDropdownNavLink in a MenuDropdown. */
export const MenuDropdownNav: React.FC<MenuDropdownNavProps> = ({
  className,
  ...props
}) => (
  <nav
    {...props}
    className={className ? `${classes.nav} ${className}` : classes.nav}
  />
);

export * from './link';
