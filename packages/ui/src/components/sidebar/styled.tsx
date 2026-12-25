import { styled } from 'styled-components';
import { Scrollbar } from '@/ui/components/scrollbar';
import { Divider } from '@/ui/components/divider';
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

// Sidebar renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept because the package exports them (no app
// uses them): they add those classes and no rules of their own, and their
// component id is the class of the part, so `${SidebarPanel}` in a styled
// component selects the panel of every Sidebar. Called without a template
// literal, so that babel-plugin-styled-components doesn't replace the ids.

/** @deprecated Use `Sidebar`. */
export const SidebarStyled = styled.div
  .attrs<{
    $isOpen: boolean;
    $isHide: boolean;
    $isOpenOnTablet: boolean;
  }>(({ $isOpen, $isHide, $isOpenOnTablet }) => ({
    className: getSidebarClassName($isOpen, $isHide, $isOpenOnTablet),
  }))
  .withConfig({ componentId: sidebarClasses.root })({});

/** @deprecated Use `Sidebar`. */
export const SidebarPanel = styled.div
  .attrs({ className: sidebarClasses.panel })
  .withConfig({ componentId: sidebarClasses.panel })({});

/** @deprecated Use `Sidebar`. */
export const SidebarTop = styled.div
  .attrs<{ $isOpen: boolean }>(({ $isOpen }) => ({
    className: getSidebarTopClassName($isOpen),
  }))
  .withConfig({ componentId: sidebarClasses.top })({});

/** @deprecated Use `Sidebar`. */
export const SidebarContent = styled.div
  .attrs({ className: sidebarClasses.content })
  .withConfig({ componentId: sidebarClasses.content })({});

/** @deprecated Use `Sidebar`. */
export const SidebarBottom = styled.div
  .attrs({ className: sidebarClasses.bottom })
  .withConfig({ componentId: sidebarClasses.bottom })({});

/** @deprecated Use `Sidebar`. */
export const SidebarWrapper = styled.div
  .attrs<{ $isScrollable: boolean; $isOpen: boolean }>(
    ({ $isScrollable, $isOpen }) => ({
      className: getSidebarWrapperClassName($isScrollable, $isOpen),
    }),
  )
  .withConfig({ componentId: sidebarClasses.wrapper })({});

/** @deprecated Use `Sidebar`. */
export const SidebarBodyScrollbarWrapper = styled(Scrollbar)
  .attrs<{ $isOpen: boolean }>(({ $isOpen }) => ({
    variant: 'secondary',
    size: 6,
    scrollShadows: sidebarScrollShadows,
    className: getSidebarBodyScrollbarClassName($isOpen),
  }))
  .withConfig({ componentId: sidebarClasses['body-scrollbar'] })({});

/** @deprecated Use `Sidebar`. */
export const SidebarToolbar = styled.div
  .attrs<{ $isOpen: boolean }>(({ $isOpen }) => ({
    className: getSidebarToolbarClassName($isOpen),
  }))
  .withConfig({ componentId: sidebarClasses.toolbar })({});

/** @deprecated Use `Sidebar`. */
export const SidebarButtons = styled.div
  .attrs({ className: sidebarClasses.buttons })
  .withConfig({ componentId: sidebarClasses.buttons })({});

/** @deprecated Use `Sidebar`. */
export const SidebarHead = styled.div
  .attrs<{ $isOpen: boolean }>(({ $isOpen }) => ({
    className: getSidebarHeadClassName($isOpen),
  }))
  .withConfig({ componentId: sidebarClasses.head })({});

/** @deprecated Use `Sidebar`. */
export const SidebarDivider = styled(Divider)
  .attrs<{ $isOpen: boolean }>(({ $isOpen }) => ({
    className: getSidebarDividerClassName($isOpen),
  }))
  .withConfig({ componentId: sidebarClasses.divider })({});

/** @deprecated Use `Sidebar`. */
export const SidebarBoxContainer = styled.div
  .attrs({ className: sidebarClasses['box-container'] })
  .withConfig({ componentId: sidebarClasses['box-container'] })({});

/** @deprecated Use `Sidebar`. */
export const SidebarSearchBox = styled.div
  .attrs({ className: sidebarClasses['search-box'] })
  .withConfig({ componentId: sidebarClasses['search-box'] })({});

/** @deprecated Use `Sidebar`. */
export const SidebarToggleBox = styled.div
  .attrs({ className: sidebarClasses['toggle-box'] })
  .withConfig({ componentId: sidebarClasses['toggle-box'] })({});
