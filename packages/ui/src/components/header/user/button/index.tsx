// The CSS of Button first: HeaderUserButton is a Button with the class of
// this module, as it was styled(Button). Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/button/styles.module.scss';
import React from 'react';
import { Button, ButtonProps } from '@/ui/components/button';
import { useHeaderMenu } from '@/ui/components/header/menu/context';
import classes from './styles.module.scss';

export const HeaderUserButton: React.FC<ButtonProps> = ({
  className,
  ...props
}) => {
  const { isInMenu } = useHeaderMenu();

  return (
    <Button
      {...props}
      className={className ? `${classes.root} ${className}` : classes.root}
      fullWidth={isInMenu}
    />
  );
};
