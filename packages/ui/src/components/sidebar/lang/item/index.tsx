import React, { useCallback } from 'react';
import { useSidebarLangDropdown } from '../context';
import classes from './styles.module.scss';

export type SidebarLangDropdownItemProps = React.ComponentPropsWithRef<'li'> & {
  /** The element to render, like the styled component the item was. */
  as?: React.ElementType;
};

// Not reaching the DOM, as when the item was a styled component.
type SidebarLangDropdownItemElementProps = Omit<
  SidebarLangDropdownItemProps,
  'onClick' | 'className' | 'as'
> & {
  forwardedAs?: unknown;
  theme?: unknown;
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

  const elementProps: SidebarLangDropdownItemElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      className={className ? `${classes.root} ${className}` : classes.root}
      onClick={handleClick}
    />
  );
};
