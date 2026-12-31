import React, { useCallback, useRef, useState } from 'react';
import { HeaderUserInfoProvider } from './context';
import { useHeaderMenu } from '../menu/context';
import { useDropdownDismiss } from '@/ui/utils';
import { useMountTransition } from '@/ui/utils/useMountTransition';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import {
  getHeaderUserInfoBodyClassName,
  getHeaderUserInfoClassName,
  getHeaderUserInfoHeadClassName,
  headerUserInfoClasses,
} from './class-names';

export interface HeaderUserInfoProps extends React.PropsWithChildren {
  avatar: React.ReactNode;
  name: string;
  tokens: string;
}

export const HeaderUserInfo: React.FC<HeaderUserInfoProps> = ({
  avatar,
  name,
  tokens,
  children,
}) => {
  const { isInMenu } = useHeaderMenu();

  const userRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  const [isOpen, setIsOpen] = useState(false);
  const toggle = useCallback(() => {
    let width: number;
    if (headRef.current !== null) {
      width = headRef.current.getBoundingClientRect().width;
    } else {
      width = 0;
    }

    setWidth(width);
    setIsOpen((isOpen) => !isOpen);
  }, []);

  const handleClose = useCallback(() => setIsOpen(false), []);

  // Listen to the document and the window only while the dropdown is open.
  useDropdownDismiss(userRef, handleClose, isOpen);

  const bodyRef = useRef<HTMLDivElement>(null);
  // Inside the menu of the header it opens and closes at once.
  const { isMounted, style } = useMountTransition(
    bodyRef,
    isOpen,
    isInMenu
      ? { from: {}, enter: {}, duration: 0 }
      : {
          from: { opacity: 0, transform: 'scale(0)' },
          enter: { opacity: 1, transform: 'scale(1)' },
          leave: { opacity: 0, transform: 'scale(0.999)' },
          duration: 150,
        },
  );

  return (
    <HeaderUserInfoProvider setIsOpen={setIsOpen}>
      <div
        ref={userRef}
        className={getHeaderUserInfoClassName(isInMenu)}
        data-test="user-info"
      >
        <div
          className={getHeaderUserInfoHeadClassName(isInMenu)}
          ref={headRef}
          onClick={toggle}
        >
          <div className={headerUserInfoClasses.info}>
            {avatar}
            <span className={headerUserInfoClasses['info-text']}>
              <Typography variant="body-s-medium">{name}</Typography>
              <Typography variant="body-xs-regular">{tokens}</Typography>
            </span>
          </div>
          <ArrowDownIcon
            className={headerUserInfoClasses.arrow}
            style={{
              transform: isOpen ? 'rotateZ(-180deg)' : 'rotateZ(0)',
            }}
          />
        </div>
        {isMounted && (
          <div
            ref={bodyRef}
            className={getHeaderUserInfoBodyClassName(isInMenu)}
            style={{ ...style, width }}
          >
            {children}
          </div>
        )}
      </div>
    </HeaderUserInfoProvider>
  );
};

export * from './parts';
export * from './item';
