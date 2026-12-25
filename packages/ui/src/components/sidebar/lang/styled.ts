import { styled } from 'styled-components';
import React from 'react';
import { animated, AnimatedProps } from '@react-spring/web';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { LanguageIcon } from '@/ui/icons/language';
import { Typography } from '../../typography';
import {
  getSidebarLangDropdownTogglerClassName,
  sidebarLangDropdownClasses,
} from './class-names';

// SidebarLangDropdown renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept because the package
// exports them: they add those classes and no rules of their own, and their
// component id is the class of the part, so `${SidebarLangDropdownList}` in
// a styled component selects it. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the ids.

/** @deprecated Use `SidebarLangDropdown`. */
export const SidebarLangDropdownStyled = styled.div
  .attrs({ className: sidebarLangDropdownClasses.root })
  .withConfig({ componentId: sidebarLangDropdownClasses.root })({});

/** @deprecated Use `SidebarLangDropdown`. */
export const SidebarLangDropdownTogglerIcon = styled(LanguageIcon)
  .attrs({
    size: 18,
    className: sidebarLangDropdownClasses['toggler-icon'],
  })
  .withConfig({ componentId: sidebarLangDropdownClasses['toggler-icon'] })({});

/** @deprecated Use `SidebarLangDropdown`. */
export const SidebarLangDropdownTogglerText = styled(Typography)
  .attrs({ className: sidebarLangDropdownClasses['toggler-text'] })
  .withConfig({ componentId: sidebarLangDropdownClasses['toggler-text'] })({});

/** @deprecated Use `SidebarLangDropdown`. */
export const SidebarLangDropdownTogglerArrow = styled(ArrowDownIcon)
  .attrs({
    size: 16,
    className: sidebarLangDropdownClasses['toggler-arrow'],
  })
  .withConfig({ componentId: sidebarLangDropdownClasses['toggler-arrow'] })({});

/** @deprecated Use `SidebarLangDropdown`. */
export const SidebarLangDropdownToggler = styled.button
  .attrs<{ $open: boolean }>(({ $open }) => ({
    className: getSidebarLangDropdownTogglerClassName($open),
  }))
  .withConfig({ componentId: sidebarLangDropdownClasses.toggler })({});

/** @deprecated Use `SidebarLangDropdown`. */
export const SidebarLangDropdownContent: React.FC<
  AnimatedProps<React.ComponentProps<'div'>>
> = styled(animated.div)
  .attrs({ className: sidebarLangDropdownClasses.content })
  .withConfig({ componentId: sidebarLangDropdownClasses.content })({});

/** The list of SidebarLangDropdownItem in a SidebarLangDropdown. */
export const SidebarLangDropdownList = styled.ul
  .attrs({ className: sidebarLangDropdownClasses.list })
  .withConfig({ componentId: sidebarLangDropdownClasses.list })({});
