// The CSS of Button first: the toggle button is a Button with the class of
// this module, as SidebarToggleButtonStyled was styled(Button). Its module,
// not the component: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/button/styles.module.scss';
import React from 'react';
import { useSidebar } from '../context';
import { sidebarIconColors } from '../icon-colors';
import { IconProvider } from '@/ui/components/icon';
import { Button, ButtonProps } from '@/ui/components/button';
import { SidebarToggleLeft, SidebarToggleRight } from '@/ui/icons';
import classes from './styles.module.scss';

export type SidebarToggleButtonProps = ButtonProps & {
  expandAriaLabel?: string;
  collapseAriaLabel?: string;
};

/** Opens and collapses the sidebar. Styled with an SCSS module. */
export const SidebarToggleButton: React.FC<SidebarToggleButtonProps> = ({
  expandAriaLabel,
  collapseAriaLabel,
  className,
  'aria-label': ariaLabel,
  ...props
}) => {
  const { isOpen, setIsOpen } = useSidebar();

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const ToggleIcon = isOpen ? SidebarToggleLeft : SidebarToggleRight;
  return (
    <Button
      {...props}
      className={className ? `${classes.root} ${className}` : classes.root}
      variant="text"
      disableHoverColor
      aria-label={ariaLabel ?? (isOpen ? collapseAriaLabel : expandAriaLabel)}
      aria-expanded={isOpen}
      onClick={handleToggle}
    >
      <IconProvider
        fill={sidebarIconColors.gray1}
        size={24}
      >
        <ToggleIcon />
      </IconProvider>
    </Button>
  );
};
