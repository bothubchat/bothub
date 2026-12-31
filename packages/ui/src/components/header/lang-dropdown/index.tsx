import React, { useCallback, useRef, useState } from 'react';
import { HeaderLangDropdownProvider } from './context';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { LanguageIcon } from '@/ui/icons/language';
import { useTheme } from '@/ui/theme';
import { useDropdownDismiss } from '@/ui/utils';
import {
  getHeaderLangDropdownTogglerClassName,
  headerLangDropdownClasses,
  headerLangDropdownContentClassName,
} from './class-names';

export interface HeaderLangDropdownProps
  extends React.ComponentPropsWithRef<'div'> {
  lang: string;
  children?: React.ReactNode;
  /** The element to render. */
  as?: React.ElementType;
}

export const HeaderLangDropdown: React.FC<HeaderLangDropdownProps> = ({
  lang,
  children,
  as: Component = 'div',
  ...props
}) => {
  const theme = useTheme();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = useCallback(() => {
    setIsOpen((isOpen) => !isOpen);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Listen to the document and the window only while the dropdown is open.
  useDropdownDismiss(dropdownRef, handleClose, isOpen, {
    closeOnScroll: true,
  });

  return (
    <HeaderLangDropdownProvider setIsOpen={setIsOpen}>
      <Component
        {...props}
        ref={dropdownRef}
      >
        <IconProvider fill={theme.colors.base.white}>
          {/* eslint-disable-next-line react/button-has-type -- no type: a submit button in a form */}
          <button
            className={getHeaderLangDropdownTogglerClassName(isOpen)}
            onClick={handleToggle}
          >
            <LanguageIcon
              size={18}
              className={headerLangDropdownClasses['toggler-icon']}
            />
            <Typography className={headerLangDropdownClasses['toggler-text']}>
              {lang}
            </Typography>
            <ArrowDownIcon
              size={16}
              className={headerLangDropdownClasses['toggler-arrow']}
              style={{
                transform: isOpen ? 'rotateZ(-180deg)' : 'rotateZ(0)',
              }}
            />
          </button>
        </IconProvider>
        {isOpen && (
          <div className={headerLangDropdownContentClassName}>{children}</div>
        )}
      </Component>
    </HeaderLangDropdownProvider>
  );
};

export * from './parts';
export * from './item';
