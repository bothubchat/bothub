import React, { useCallback, useRef, useState } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { HeaderLangDropdownProvider } from './context';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { LanguageIcon } from '@/ui/icons/language';
import { useTheme } from '@/ui/theme';
import { useDropdownDismiss } from '@/ui/utils';
import {
  getHeaderLangDropdownContentClassName,
  getHeaderLangDropdownTogglerClassName,
  headerLangDropdownClasses,
} from './class-names';

export interface HeaderLangDropdownProps
  extends React.ComponentPropsWithRef<'div'> {
  lang: string;
  children?: React.ReactNode;
  /** The element to render, like the styled component the root was. */
  as?: React.ElementType;
}

// Not reaching the DOM, as when the root was a styled component.
type HeaderLangDropdownElementProps = Omit<
  HeaderLangDropdownProps,
  'lang' | 'children' | 'as'
> & {
  forwardedAs?: unknown;
  theme?: unknown;
};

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

  const elementProps: HeaderLangDropdownElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <HeaderLangDropdownProvider setIsOpen={setIsOpen}>
      <Component
        {...elementProps}
        ref={dropdownRef}
      >
        <IconProvider fill={theme.colors.base.white}>
          {/* eslint-disable-next-line react/button-has-type -- no type, as the styled button had */}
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
        {dropdownTransition(
          (style, item) =>
            item && (
              <animated.div
                className={getHeaderLangDropdownContentClassName(isOpen)}
                style={style}
              >
                {children}
              </animated.div>
            ),
        )}
      </Component>
    </HeaderLangDropdownProvider>
  );
};

export * from './styled';
export * from './item';
