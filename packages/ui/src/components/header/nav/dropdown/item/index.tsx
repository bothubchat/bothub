// The CSS of Typography first: the title and the text are Typography
// elements with the classes of this module. Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import React, { useCallback } from 'react';
import { Typography } from '@/ui/components/typography';
import { useHeaderNavDropdown } from '../context';
import classes from './styles.module.scss';

export interface HeaderNavDropdownItemProps
  extends Omit<React.ComponentPropsWithRef<'a'>, 'title'> {
  icon: React.ReactNode;
  title: string;
  text: string;
  as?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  to?: string;
}

export const HeaderNavDropdownItem: React.FC<HeaderNavDropdownItemProps> = ({
  icon,
  title,
  text,
  as,
  to,
  className,
  ...props
}) => {
  const { setIsOpen } = useHeaderNavDropdown();

  const { onClick } = props;
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      setIsOpen(false);
    },
    [onClick, setIsOpen],
  );

  const Component: React.ElementType = as ?? 'a';

  return (
    <Component
      {...props}
      to={to}
      className={className ? `${classes.root} ${className}` : classes.root}
      onClick={handleClick}
    >
      <div className={classes.content}>
        {icon}
        <div className={classes.info}>
          <Typography className={classes.title}>{title}</Typography>
          <Typography className={classes.text}>{text}</Typography>
        </div>
      </div>
    </Component>
  );
};
