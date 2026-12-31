import React, { useCallback, useRef, useState } from 'react';
import { HeaderNavDropdownProvider } from './context';
import { useHeaderMenu } from '../../menu/context';
import { useHeader } from '../../context';
import { useDropdownDismiss } from '@/ui/utils';
import { useMountTransition } from '@/ui/utils/useMountTransition';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import {
  getHeaderNavDropdownBodyClassName,
  getHeaderNavDropdownClassName,
  getHeaderNavDropdownHeadClassName,
  headerNavDropdownClasses,
} from './class-names';

export interface HeaderNavDropdownProps extends React.PropsWithChildren {
  label: string;
}

export const HeaderNavDropdown: React.FC<HeaderNavDropdownProps> = ({
  label,
  children,
}) => {
  const { variant } = useHeader();
  const { isInMenu } = useHeaderMenu();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const toggleDropdown = useCallback(() => {
    setIsOpen((isOpen) => !isOpen);
  }, []);

  const handleClose = useCallback(() => setIsOpen(false), []);

  // Inside the mobile menu the dropdown works as an accordion and stays open.
  // Outside it, the document and the window are listened to only while open.
  const shouldCloseOnOutside = isOpen && !isInMenu;

  useDropdownDismiss(dropdownRef, handleClose, shouldCloseOnOutside);

  const bodyRef = useRef<HTMLDivElement>(null);
  const { isMounted, style } = useMountTransition(bodyRef, isOpen, {
    from: { opacity: 0, transform: 'scale(0)' },
    enter: { opacity: 1, transform: 'scale(1)' },
    leave: { opacity: 0, transform: 'scale(0.999)' },
    duration: 150,
  });

  return (
    <HeaderNavDropdownProvider setIsOpen={setIsOpen}>
      <div
        className={getHeaderNavDropdownClassName(isInMenu)}
        ref={dropdownRef}
      >
        <span
          className={getHeaderNavDropdownHeadClassName(
            variant,
            isInMenu,
            isOpen,
          )}
          onClick={toggleDropdown}
        >
          {label}
          <ArrowDownIcon
            className={headerNavDropdownClasses.arrow}
            style={{
              transform: isOpen ? 'rotateZ(-180deg)' : 'rotateZ(0)',
            }}
          />
        </span>
        {isMounted && (
          <div
            ref={bodyRef}
            className={getHeaderNavDropdownBodyClassName(isInMenu)}
            style={style}
          >
            {children}
          </div>
        )}
      </div>
    </HeaderNavDropdownProvider>
  );
};

export * from './parts';
export * from './item';
