import React, {
  StyleHTMLAttributes,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTheme } from '@/ui/theme';
import { useIsomorphicLayoutEffect } from '@/ui/utils/useIsomorphicLayoutEffect';
import {
  getSidebarBodyScrollbarClassName,
  getSidebarClassName,
  getSidebarDividerClassName,
  getSidebarHeadClassName,
  getSidebarToolbarClassName,
  getSidebarTopClassName,
  getSidebarWrapperClassName,
  sidebarClasses,
} from './class-names';
import { sidebarScrollShadows } from './scroll-shadows';
import { SidebarProvider } from './context';
import { Divider } from '../divider';
import { Scrollbar, ScrollbarRef } from '../scrollbar';
import { animateSidebarResize, getSidebarWidth } from './resize-animation';

export type SidebarOpenEventHandler = (open: boolean) => unknown;

export interface SidebarProps extends React.PropsWithChildren {
  open?: boolean;
  defaultOpen?: boolean;
  className?: string;
  id?: string;
  lang?: React.ReactNode;
  logo?: React.ReactNode;
  menu?: React.ReactNode;
  buttons?: React.ReactNode;
  buttonsModal?: React.ReactNode;
  toggle?: React.ReactNode;
  user?: React.ReactNode;
  search?: React.ReactNode;
  deleteButton?: React.ReactNode;
  isHide?: boolean;
  isOpenOnTablet: boolean;
  // themeSwitcher?: React.ReactNode;
  style?: StyleHTMLAttributes<HTMLElement>;
  onOpen?: SidebarOpenEventHandler;
  banner?: React.ReactNode;
  'aria-label'?: string;
}

/**
 * The sidebar of the dashboard: a column on desktop that opens and
 * collapses, a drawer on a tablet, the whole screen on a phone. Styled with
 * an SCSS module.
 */
export const Sidebar: React.FC<SidebarProps> = ({
  open,
  defaultOpen = true,
  className,
  id,
  user,
  logo,
  menu,
  buttons,
  buttonsModal,
  toggle,
  deleteButton,
  search,
  lang,
  isOpenOnTablet,
  isHide = false,
  children,
  style,
  banner,
  onOpen,
  'aria-label': ariaLabel,
}) => {
  const initialIsOpen = open;
  const setInitialIsOpen = useCallback<
    React.Dispatch<React.SetStateAction<boolean>>
  >(
    (open) => {
      if (typeof open === 'boolean') {
        onOpen?.(open);
      }
    },
    [onOpen],
  );
  const [isOpen, setIsOpen] =
    typeof initialIsOpen === 'boolean'
      ? [initialIsOpen, setInitialIsOpen]
      : useState(defaultOpen);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const ref = React.useRef<ScrollbarRef>(null);
  const scrollbarElement = ref.current?.element ?? null;
  const [isScrolling, setIsScrolling] = useState<boolean>(false);
  const theme = useTheme();
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const width = getSidebarWidth(isOpen, isHide);
  const widthRef = useRef(width);
  const resizeAnimationsRef = useRef<Animation[]>([]);

  // Before paint: the first frame with the new width already has the edge
  // where it was
  useIsomorphicLayoutEffect(() => {
    const from = widthRef.current;
    widthRef.current = width;
    resizeAnimationsRef.current.forEach((animation) => animation.cancel());
    resizeAnimationsRef.current = [];
    if (from === width || !rootRef.current || !panelRef.current) {
      return;
    }

    resizeAnimationsRef.current = animateSidebarResize({
      root: rootRef.current,
      panel: panelRef.current,
      from,
      to: width,
      tabletMaxWidth: theme.dashboard.tablet.maxWidth,
    });
  }, [width, theme.dashboard.tablet.maxWidth]);

  useEffect(
    () => () => {
      resizeAnimationsRef.current.forEach((animation) => animation.cancel());
    },
    [],
  );

  useEffect(() => {
    if (!ref.current?.element) return;

    const observer = new ResizeObserver(() => {
      if (
        ref.current?.element?.clientHeight !==
        ref.current?.element?.scrollHeight
      ) {
        setIsScrolling(true);
      } else {
        setIsScrolling(false);
      }
    });

    observer.observe(ref.current.element);

    return () => {
      observer.disconnect();
    };
  }, [ref.current?.element]);

  const rootClassName = getSidebarClassName(isOpen, isHide, isOpenOnTablet);

  return (
    <SidebarProvider
      isOpen={isOpen}
      isEdit={isEdit}
      scrollbarElement={scrollbarElement}
      setIsEdit={setIsEdit}
      setIsOpen={setIsOpen}
    >
      <div
        style={style}
        className={className ? `${rootClassName} ${className}` : rootClassName}
        id={id}
        aria-label={ariaLabel}
        aria-hidden={isHide || undefined}
        // The rows take their collapsed look from it, see ./collapsed
        data-sidebar-collapsed={isOpen ? undefined : ''}
        ref={rootRef}
      >
        <div
          className={sidebarClasses.panel}
          ref={panelRef}
        >
          <div className={getSidebarTopClassName(isOpen)}>
            <div className={getSidebarHeadClassName(isOpen)}>
              {isOpen && logo}
              {isOpen && lang}
              {!isOpen && toggle}
              {menu}
            </div>
            {!isOpen && (
              <Divider className={getSidebarDividerClassName(isOpen)} />
            )}
            <div className={getSidebarToolbarClassName(isOpen)}>
              <div className={sidebarClasses.buttons}>
                {buttons}
                {buttonsModal}
              </div>
              {isOpen && (
                <div className={sidebarClasses['toggle-box']}>{toggle}</div>
              )}
            </div>
            {isOpen && (
              <div className={sidebarClasses['search-box']}>{search}</div>
            )}
            <Divider className={getSidebarDividerClassName(isOpen)} />
          </div>
          <div className={sidebarClasses.content}>
            <div className={getSidebarWrapperClassName(isScrolling, isOpen)}>
              <Scrollbar
                ref={ref}
                className={getSidebarBodyScrollbarClassName(isOpen)}
                variant="secondary"
                size={6}
                scrollShadows={sidebarScrollShadows}
              >
                {children}
              </Scrollbar>
            </div>
          </div>
          {isOpen && (
            <div className={sidebarClasses['box-container']}>
              {!isEdit && banner}
              {isEdit && deleteButton}
            </div>
          )}
          <div className={sidebarClasses.bottom}>{user}</div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export * from './user-info';
export * from './styled';
export * from './context';
export * from './dropdown';
export * from './group';
export * from './buttons';
export * from './chat';
export * from './toggle-button';
export * from './menu';
export * from './lang';
export * from './list';
