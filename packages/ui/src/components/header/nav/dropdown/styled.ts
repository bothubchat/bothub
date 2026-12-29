import { styled } from 'styled-components';
import { animated } from '@react-spring/web';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { HeaderVariant } from '../../types';
import {
  getHeaderNavDropdownBodyClassName,
  getHeaderNavDropdownClassName,
  getHeaderNavDropdownHeadClassName,
  headerNavDropdownClasses,
} from './class-names';

// HeaderNavDropdown renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own.

/** @deprecated Use `HeaderNavDropdown`. */
export const HeaderNavDropdownStyled = styled.div.attrs<{ $inMenu: boolean }>(
  ({ $inMenu }) => ({ className: getHeaderNavDropdownClassName($inMenu) }),
)``;

/** @deprecated Use `HeaderNavDropdown`. */
export const HeaderNavDropdownArrow = styled(ArrowDownIcon).attrs({
  className: headerNavDropdownClasses.arrow,
})``;

/** @deprecated Use `HeaderNavDropdown`. */
export const HeaderNavDropdownHead = styled.a.attrs<{
  $variant: HeaderVariant;
  $active: boolean;
  $inMenu: boolean;
}>(({ $variant, $active, $inMenu }) => ({
  className: getHeaderNavDropdownHeadClassName($variant, $inMenu, $active),
}))``;

/** @deprecated Use `HeaderNavDropdown`. */
export const HeaderNavDropdownBody = styled(animated.div).attrs<{
  $inMenu: boolean;
}>(({ $inMenu }) => ({
  className: getHeaderNavDropdownBodyClassName($inMenu),
}))``;

/**
 * The grid of HeaderNavDropdownItem in a dropdown. Its component id is its
 * class (`bh-header-nav-dropdown__list`), so `${HeaderNavDropdownList}` in
 * a styled component selects it. Called without a template literal, so
 * that babel-plugin-styled-components doesn't replace the id.
 */
export const HeaderNavDropdownList = styled.div
  .attrs({ className: headerNavDropdownClasses.list })
  .withConfig({ componentId: headerNavDropdownClasses.list })({});
