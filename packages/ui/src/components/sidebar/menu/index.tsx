import { useCallback, useEffect, useRef, useState } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { MenuIcon } from '@/ui/icons/menu';
import { getSidebarMenuListClassName, sidebarMenuClasses } from './class-names';
import { useSidebar } from '../context';
import { SidebarMenuProvider } from './context';
import { useOnClickOutside } from '@/ui/utils';

/**
 * The menu of the pages in the head of the sidebar: a popup of the open
 * sidebar, a column of icons in the collapsed one. Styled with an SCSS
 * module.
 */
export const SidebarMenu = ({ children }: { children: React.ReactNode }) => {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { isOpen: sidebarOpen } = useSidebar();
  const [isOpen, setIsOpen] = useState(false);
  const [isShowTooltips, setShowTooltips] = useState(false);
  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [sidebarOpen]);

  const menuTransition = useTransition(isOpen, {
    from: {
      opacity: 0,
      scale: 0.85,
    },
    enter: {
      opacity: 1,
      scale: 1,
    },
    leave: {
      opacity: 0,
      scale: 0.85,
    },
    config: { duration: 150 },
  });

  const handleMouseEnter = useCallback(() => {
    setShowTooltips(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setShowTooltips(false);
  }, []);

  useOnClickOutside(sidebarRef, () => {
    setIsOpen(false);
  });

  return (
    <div
      className={sidebarMenuClasses.root}
      ref={sidebarRef}
    >
      <Button
        size="small"
        onClick={handleToggle}
      >
        {isOpen && <CloseIcon />}
        {!isOpen && <MenuIcon />}
      </Button>
      <SidebarMenuProvider value={{ isShowTooltips, setShowTooltips }}>
        {menuTransition(
          (style, item) =>
            item && (
              <animated.ul
                className={getSidebarMenuListClassName(sidebarOpen)}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                style={style}
              >
                {children}
              </animated.ul>
            ),
        )}
      </SidebarMenuProvider>
    </div>
  );
};

export * from './item';
