import React, { useCallback } from 'react';
import { useSidebarLangDropdown } from '../context';
import classes from './styles.module.scss';

export type SidebarLangDropdownItemProps = React.ComponentPropsWithRef<'li'> & {
  /** The element to render. */
  as?: React.ElementType;
};

/**
 * A language of a SidebarLangDropdown, which it closes. Styled with an SCSS
 * module.
 */
export const SidebarLangDropdownItem: React.FC<
  SidebarLangDropdownItemProps
> = ({ onClick, className, as: Component = 'li', ...props }) => {
  const { setIsOpen } = useSidebarLangDropdown();

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLLIElement>) => {
      onClick?.(event);
      setIsOpen(false);
    },
    [onClick],
  );

  return (
    <Component
      {...props}
      className={className ? `${classes.root} ${className}` : classes.root}
      onClick={handleClick}
    />
  );
};
