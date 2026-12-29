import { styled } from 'styled-components';
import React from 'react';
import { animated, AnimatedProps } from '@react-spring/web';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { LanguageIcon } from '@/ui/icons/language';
import { Typography } from '../../typography';
import {
  getHeaderLangDropdownContentClassName,
  getHeaderLangDropdownTogglerClassName,
  headerLangDropdownClasses,
} from './class-names';

// HeaderLangDropdown renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own.

/** @deprecated Use `HeaderLangDropdown`. */
export const HeaderLangDropdownStyled = styled.div``;

/** @deprecated Use `HeaderLangDropdown`. */
export const HeaderLangDropdownTogglerIcon = styled(LanguageIcon).attrs({
  size: 18,
  className: headerLangDropdownClasses['toggler-icon'],
})``;

/** @deprecated Use `HeaderLangDropdown`. */
export const HeaderLangDropdownTogglerText = styled(Typography).attrs({
  className: headerLangDropdownClasses['toggler-text'],
})``;

/** @deprecated Use `HeaderLangDropdown`. */
export const HeaderLangDropdownTogglerArrow = styled(ArrowDownIcon).attrs({
  size: 16,
  className: headerLangDropdownClasses['toggler-arrow'],
})``;

/** @deprecated Use `HeaderLangDropdown`. */
export const HeaderLangDropdownToggler = styled.button.attrs<{
  $open: boolean;
}>(({ $open }) => ({
  className: getHeaderLangDropdownTogglerClassName($open),
}))``;

/** @deprecated Use `HeaderLangDropdown`. */
export const HeaderLangDropdownContent: React.FC<
  AnimatedProps<React.ComponentProps<'div'>> & { $open: boolean }
> = styled(animated.div).attrs<{ $open: boolean }>(({ $open }) => ({
  className: getHeaderLangDropdownContentClassName($open),
}))``;

/**
 * The list of HeaderLangDropdownItem in a HeaderLangDropdown. Its component
 * id is its class (`bh-header-lang-dropdown__list`), so
 * `${HeaderLangDropdownList}` in a styled component selects it. Called
 * without a template literal, so that babel-plugin-styled-components
 * doesn't replace the id.
 */
export const HeaderLangDropdownList = styled.ul
  .attrs({ className: headerLangDropdownClasses.list })
  .withConfig({ componentId: headerLangDropdownClasses.list })({});
