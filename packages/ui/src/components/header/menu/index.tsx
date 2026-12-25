import React, { useEffect } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { useHeader } from '../context';
import { HeaderMenuProvider } from './context';
import classes from './styles.module.scss';

export interface HeaderMenuProps extends React.PropsWithChildren {
  isPreset?: boolean;
}

export const HeaderMenu: React.FC<HeaderMenuProps> = ({
  isPreset,
  children,
}) => {
  const { variant, isMenuOpen } = useHeader();

  useEffect(() => {
    if (isMenuOpen) {
      window.scrollTo({
        top: 0,
      });
    }
  }, [isMenuOpen]);

  const w =
    typeof window !== 'undefined'
      ? window
      : {
          innerHeight: 1920,
        };
  const menuTransition = useTransition(isMenuOpen, {
    from: {
      opacity: 0,
      transform: `translateY(${-w.innerHeight}px)`,
    },
    enter: {
      opacity: 1,
      transform: 'translateY(0px)',
    },
    leave: {
      opacity: 0,
      transform: `translateY(${-w.innerHeight}px)`,
    },
    config: { duration: 150 },
  });

  const contentClassName =
    variant === 'main'
      ? `${classes.content} ${classes['content-main']}`
      : isPreset
        ? `${classes.content} ${classes['content-dashboard']}`
        : `${classes.content} ${classes['content-dashboard']} ${classes['content-not-preset']}`;

  // The page doesn't scroll while the menu is open: a rule of the module
  // for a body with an open menu (`open`), not a global style.
  return (
    <HeaderMenuProvider isInMenu>
      {menuTransition(
        (style, item) =>
          item && (
            <div
              className={
                isMenuOpen ? `${classes.root} ${classes.open}` : classes.root
              }
            >
              <animated.div
                className={contentClassName}
                style={style}
              >
                {children}
              </animated.div>
            </div>
          ),
      )}
    </HeaderMenuProvider>
  );
};

export * from './context';
export * from './toggle-button';
