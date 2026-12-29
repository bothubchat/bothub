import React, { useCallback, useRef, useState } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { HeaderNavDropdownProvider } from './context';
import { useHeaderMenu } from '../../menu/context';
import { useHeader } from '../../context';
import { useDropdownDismiss } from '@/ui/utils';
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

  const dropdownTransition = useTransition(isOpen, {
    from: {
      opacity: 0,
      transform: 'scale(0)',
    },
    enter: {
      opacity: isOpen ? 1 : 0.5,
      transform: `scale(${isOpen ? 1 : 0.999})`,
    },
    leave: {
      opacity: 0,
      transform: 'scale(0.999)',
    },
    config: { duration: 150 },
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
        {dropdownTransition(
          (style, item) =>
            item && (
              <animated.div
                className={getHeaderNavDropdownBodyClassName(isInMenu)}
                style={style}
              >
                {children}
              </animated.div>
            ),
        )}
      </div>
    </HeaderNavDropdownProvider>
  );
};

export * from './styled';
export * from './item';
