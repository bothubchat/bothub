import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { SidebarLangDropdownProvider } from './context';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { LanguageIcon } from '@/ui/icons/language';
import { sidebarIconColors } from '../icon-colors';
import {
  getSidebarLangDropdownTogglerClassName,
  sidebarLangDropdownClasses,
} from './class-names';

export interface SidebarLangDropdownProps
  extends React.ComponentPropsWithRef<'div'> {
  lang: string;
  /** The element to render, like the styled component the root was. */
  as?: React.ElementType;
}

// Not reaching the DOM, as when the root was a styled component.
type SidebarLangDropdownElementProps = Omit<
  SidebarLangDropdownProps,
  'lang' | 'children' | 'className' | 'as'
> & {
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * The language of the interface in the head of the sidebar, with the list of
 * the others. Styled with an SCSS module.
 */
export const SidebarLangDropdown: React.FC<SidebarLangDropdownProps> = ({
  lang,
  children,
  className,
  as: Component = 'div',
  ...props
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = useCallback(() => {
    setIsOpen(!isOpen);
  }, [isOpen]);

  useEffect(() => {
    const dropdownEl: HTMLDivElement | null = dropdownRef.current;

    if (dropdownEl !== null) {
      const clickListener = (event: Event) => {
        if (!dropdownEl.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };
      const blurListener = () => setIsOpen(false);

      document.addEventListener('click', clickListener);
      window.addEventListener('blur', blurListener);

      return () => {
        document.removeEventListener('click', clickListener);
        window.removeEventListener('blur', blurListener);
      };
    }
  }, []);

  const dropdownTransition = useTransition(isOpen, {
    from: {
      opacity: 0,
      transform: 'scale(0)',
    },
    enter: {
      opacity: isOpen ? 1 : 0.5,
      transform: `scale(${isOpen ? 1 : 0.999})`,
    },
    leave: { opacity: 0, transform: 'scale(0.999)' },
    config: { duration: 150 },
  });

  const elementProps: SidebarLangDropdownElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <SidebarLangDropdownProvider setIsOpen={setIsOpen}>
      <Component
        {...elementProps}
        className={
          className
            ? `${sidebarLangDropdownClasses.root} ${className}`
            : sidebarLangDropdownClasses.root
        }
        ref={dropdownRef}
      >
        <IconProvider fill={sidebarIconColors.white}>
          {/* eslint-disable-next-line react/button-has-type -- no type, as the styled button had */}
          <button
            className={getSidebarLangDropdownTogglerClassName(isOpen)}
            onClick={handleToggle}
          >
            <LanguageIcon
              size={18}
              className={sidebarLangDropdownClasses['toggler-icon']}
            />
            <Typography className={sidebarLangDropdownClasses['toggler-text']}>
              {lang}
            </Typography>
            <ArrowDownIcon
              size={16}
              className={sidebarLangDropdownClasses['toggler-arrow']}
              style={{
                transform: isOpen ? 'rotateZ(-180deg)' : 'rotateZ(0)',
              }}
            />
          </button>
        </IconProvider>
        {dropdownTransition(
          (style, item) =>
            item && (
              <animated.div
                className={sidebarLangDropdownClasses.content}
                style={style}
              >
                {children}
              </animated.div>
            ),
        )}
      </Component>
    </SidebarLangDropdownProvider>
  );
};

export * from './styled';
export * from './item';
