import React, { useCallback } from 'react';
import { useHeaderLangDropdown } from '../context';
import classes from './styles.module.scss';

export type HeaderLangDropdownItemProps = React.ComponentPropsWithRef<'li'> & {
  /** The element to render. */
  as?: React.ElementType;
};

export const HeaderLangDropdownItem: React.FC<HeaderLangDropdownItemProps> = ({
  onClick,
  className,
  as: Component = 'li',
  ...props
}) => {
  const { setIsOpen } = useHeaderLangDropdown();

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLLIElement>) => {
      onClick?.(event);
      setIsOpen(false);
    },
    [onClick, setIsOpen],
  );

  return (
    <Component
      {...props}
      className={className ? `${classes.root} ${className}` : classes.root}
      onClick={handleClick}
    />
  );
};
