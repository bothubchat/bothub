import React, { useEffect, useRef } from 'react';
import { useMountTransition } from '@/ui/utils/useMountTransition';
import { useHeader } from '../context';
import { HeaderMenuProvider } from './context';
import { useBodyLock } from './body-lock';
import classes from './styles.module.scss';

export interface HeaderMenuProps extends React.PropsWithChildren {
  isPreset?: boolean;
}

export const HeaderMenu: React.FC<HeaderMenuProps> = ({
  isPreset,
  children,
}) => {
  const { variant, isMenuOpen } = useHeader();

  useBodyLock(isMenuOpen);

  useEffect(() => {
    if (isMenuOpen) {
      window.scrollTo({
        top: 0,
      });
    }
  }, [isMenuOpen]);

  const contentRef = useRef<HTMLDivElement>(null);
  const windowHeight =
    typeof window !== 'undefined' ? window.innerHeight : 1920;
  const { isMounted, style } = useMountTransition(contentRef, isMenuOpen, {
    from: { opacity: 0, transform: `translateY(${-windowHeight}px)` },
    enter: { opacity: 1, transform: 'translateY(0px)' },
    duration: 150,
  });

  const contentClassName =
    variant === 'main'
      ? `${classes.content} ${classes['content-main']}`
      : isPreset
        ? `${classes.content} ${classes['content-dashboard']}`
        : `${classes.content} ${classes['content-dashboard']} ${classes['content-not-preset']}`;

  return (
    <HeaderMenuProvider isInMenu>
      {isMounted && (
        <div className={classes.root}>
          <div
            ref={contentRef}
            className={contentClassName}
            style={style}
          >
            {children}
          </div>
        </div>
      )}
    </HeaderMenuProvider>
  );
};

export * from './context';
export * from './toggle-button';
