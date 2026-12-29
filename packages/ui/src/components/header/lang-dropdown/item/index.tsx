import React, { useCallback } from 'react';
import { useHeaderLangDropdown } from '../context';
import classes from './styles.module.scss';

export type HeaderLangDropdownItemProps = React.ComponentPropsWithRef<'li'> & {
  /** The element to render, like the styled component the item was. */
  as?: React.ElementType;
};

// Not reaching the DOM, as when the item was a styled component.
type HeaderLangDropdownItemElementProps = Omit<
  HeaderLangDropdownItemProps,
  'onClick' | 'className' | 'as'
> & {
  forwardedAs?: unknown;
  theme?: unknown;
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

  const elementProps: HeaderLangDropdownItemElementProps = props;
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
