import React from 'react';
import { Container } from '../container';
import { HeaderMenu, HeaderMenuToggleButton } from './menu';
import { HeaderVariant } from './types';
import { HeaderProvider } from './context';
import { useControllableState } from '@/ui/utils';
import {
  getHeaderClassName,
  getHeaderContainerContentClassName,
  getHeaderContentClassName,
  headerClasses,
} from './class-names';

export type HeaderOpenEventHandler = (open: boolean) => unknown;
export type HeaderTabletToggleEventHandler = () => unknown;

export interface HeaderProps
  extends Omit<React.ComponentPropsWithRef<'header'>, 'lang'> {
  /** The element to render, like the styled component Header rendered. */
  as?: React.ElementType;
  id?: string;
  variant?: HeaderVariant | 'admin';
  logo?: React.ReactNode;
  nav?: React.ReactNode;
  buttonsTablet?: React.ReactNode;
  lang?: React.ReactNode;
  user?: React.ReactNode;
  themeSwitcher?: React.ReactNode;
  open?: boolean;
  isPreset?: boolean;
  tabletMenuOpen?: boolean;
  onOpen?: HeaderOpenEventHandler;
  onTabletOpen?: HeaderTabletToggleEventHandler;
  infoBlock?: React.ReactNode;
  menuToggleAriaLabel?: string;
}

export const Header: React.FC<HeaderProps> = ({
  id,
  variant = 'main',
  logo,
  nav,
  buttonsTablet,
  lang,
  user,
  themeSwitcher,
  open,
  tabletMenuOpen,
  onOpen,
  onTabletOpen,
  isPreset = false,
  infoBlock,
  menuToggleAriaLabel,
  className,
  ...props
}) => {
  const [isMenuOpen, setIsMenuOpen] = useControllableState({
    value: open,
    defaultValue: false,
    onChange: onOpen,
  });

  const menuNode: React.ReactNode = (
    <HeaderMenu isPreset={isPreset}>
      {themeSwitcher}
      {nav}
      {user}
    </HeaderMenu>
  );

  // A styled() wrapper with `forwardedAs` picks the element as `as`, like it
  // did when Header rendered a styled component; `theme` never reached the
  // DOM.
  const {
    as: Component = 'header',
    ...elementProps
  }: Omit<typeof props, 'as'> & {
    as?: React.ElementType;
    forwardedAs?: unknown;
    theme?: unknown;
  } = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const classNames = getHeaderClassName(variant);

  return (
    <HeaderProvider
      variant={variant === 'admin' ? 'dashboard' : variant}
      isMenuOpen={isMenuOpen}
      setIsMenuOpen={setIsMenuOpen}
    >
      <Component
        {...elementProps}
        className={className ? `${classNames} ${className}` : classNames}
        id={id}
      >
        {infoBlock}
        <div className={getHeaderContentClassName(variant)}>
          <Container
            className={headerClasses.container}
            disabled={variant === 'dashboard'}
          >
            <div
              className={getHeaderContainerContentClassName('desktop', variant)}
            >
              <div className={headerClasses.left}>
                {logo}
                {nav}
              </div>
              <div className={headerClasses.right}>
                {themeSwitcher}
                {lang}
                {user}
                <HeaderMenuToggleButton aria-label={menuToggleAriaLabel} />
              </div>
            </div>
            <div
              className={getHeaderContainerContentClassName('tablet', variant)}
            >
              <div className={headerClasses.left}>
                <HeaderMenuToggleButton
                  isOpen={tabletMenuOpen}
                  onTabletOpen={onTabletOpen}
                  aria-label={menuToggleAriaLabel}
                />
                {buttonsTablet}
              </div>
              <div className={headerClasses.center}>{logo}</div>
              <div className={headerClasses.right}>
                {lang}
                {user}
              </div>
            </div>
            <div
              className={getHeaderContainerContentClassName('mobile', variant)}
            >
              <div className={headerClasses.center}>{logo}</div>
              <div className={headerClasses.right}>
                {lang}
                {variant === 'main' && (
                  <HeaderMenuToggleButton aria-label={menuToggleAriaLabel} />
                )}
              </div>
            </div>
          </Container>
        </div>
        {menuNode}
      </Component>
      {variant === 'main' && <div className={headerClasses.offset} />}
    </HeaderProvider>
  );
};

export * from './styled';
export * from './nav';
export * from './lang-dropdown';
export * from './user';
export * from './user-info';
export * from './menu';
export * from './types';
export * from './context';
export * from './multi-level-menu';
export * from './menu-nav';
