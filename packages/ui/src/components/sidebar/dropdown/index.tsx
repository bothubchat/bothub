import React, { useEffect, useRef, useState } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { SidebarDropdownProvider } from './context';
import { IconProvider } from '@/ui/components/icon';
import { MenuDotIcon } from '@/ui/icons/menu-dot';
import { sidebarIconColors } from '../icon-colors';
import { sidebarDropdownClasses } from './class-names';

export interface SidebarDropdownProps
  extends React.ComponentPropsWithRef<'div'> {
  /** The element to render, like the styled component the root was. */
  as?: React.ElementType;
}

// Not reaching the DOM, as when the root was a styled component.
type SidebarDropdownElementProps = Omit<
  SidebarDropdownProps,
  'children' | 'className' | 'as'
> & {
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * The menu of the actions with a chat or a group of the sidebar. Styled with
 * an SCSS module.
 */
export const SidebarListActions: React.FC<SidebarDropdownProps> = ({
  children,
  className,
  as: Component = 'div',
  ...props
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    const dropdownEl: HTMLDivElement | null = dropdownRef.current;

    // Закрытое меню не слушает document и window: меню есть у каждого чата
    if (isOpen && dropdownEl !== null) {
      const clickListener = (event: Event) => {
        if (!dropdownEl.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      const blurListener = () => setIsOpen(false);
      const scrollListener = () => setIsOpen(false);

      document.addEventListener('click', clickListener, true);
      window.addEventListener('blur', blurListener, true);
      window.addEventListener('scroll', scrollListener, true);
      return () => {
        document.removeEventListener('click', clickListener, true);
        window.removeEventListener('blur', blurListener, true);
        window.removeEventListener('scroll', scrollListener, true);
      };
    }
  }, [isOpen]);

  const contentPosition = dropdownRef.current?.getBoundingClientRect() ?? {
    right: 0,
    bottom: 0,
  };

  const dropdownTransition = useTransition(isOpen, {
    from: {
      opacity: 0,
    },
    enter: {
      opacity: 1,
    },
    leave: {
      opacity: 0,
    },
    config: {
      duration: 150,
    },
  });

  const elementProps: SidebarDropdownElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <SidebarDropdownProvider setIsOpen={setIsOpen}>
      <Component
        {...elementProps}
        className={
          className
            ? `${sidebarDropdownClasses.root} ${className}`
            : sidebarDropdownClasses.root
        }
        ref={dropdownRef}
      >
        {/* eslint-disable-next-line react/button-has-type -- no type, as the styled button had */}
        <button
          className={sidebarDropdownClasses.toggler}
          ref={buttonRef}
          onClick={handleToggle}
        >
          <IconProvider fill={sidebarIconColors.white}>
            <MenuDotIcon
              size={18}
              className={sidebarDropdownClasses['toggler-icon']}
            />
          </IconProvider>
        </button>
        {dropdownTransition(
          (style, item) =>
            item && (
              <animated.div
                className={sidebarDropdownClasses.content}
                style={{
                  ...style,
                  top: contentPosition.bottom,
                  left: contentPosition.right,
                }}
                ref={contentRef}
              >
                <div className={sidebarDropdownClasses.list}>{children}</div>
              </animated.div>
            ),
        )}
      </Component>
    </SidebarDropdownProvider>
  );
};

export { SidebarDropdownItem } from './item';
