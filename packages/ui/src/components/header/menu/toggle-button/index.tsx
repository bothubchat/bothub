// The CSS of Button first: the toggle button is a Button with the class of
// this module, as HeaderMenuToggleButtonStyled was styled(Button). Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/button/styles.module.scss';
import React, { useCallback } from 'react';
import { Button } from '../../../button';
import { HeaderMenuToggleIcon } from './icon';
import { useHeader } from '../../context';
import classes from './styles.module.scss';

type HeaderTabletToggleEventHandler = () => unknown;

export interface HeaderMenuToggleButtonProps {
  isOpen?: boolean;
  onTabletOpen?: HeaderTabletToggleEventHandler;
  'aria-label'?: string;
}

export const HeaderMenuToggleButton: React.FC<HeaderMenuToggleButtonProps> = ({
  isOpen,
  onTabletOpen,
  'aria-label': ariaLabel,
}) => {
  const { isMenuOpen, setIsMenuOpen } = useHeader();

  const toggleMenu = useCallback(() => {
    if (onTabletOpen) {
      onTabletOpen();
      return;
    }
    setIsMenuOpen((isMenuOpen) => !isMenuOpen);
  }, [onTabletOpen, setIsMenuOpen]);

  return (
    <Button
      className={classes.root}
      aria-label={ariaLabel}
      aria-expanded={isOpen ?? isMenuOpen}
      onClick={toggleMenu}
    >
      <HeaderMenuToggleIcon isOpen={isOpen} />
    </Button>
  );
};
