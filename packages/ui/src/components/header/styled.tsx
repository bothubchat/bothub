import { styled } from 'styled-components';
import { Container } from '../container';
import {
  getHeaderClassName,
  getHeaderContainerContentClassName,
  getHeaderContentClassName,
  headerClasses,
  HeaderClassVariant,
  HeaderScreenSize,
} from './class-names';

// Header renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own.

/** @deprecated Header renders it for the `main` variant. */
export const HeaderOffset = styled.div.attrs({
  className: headerClasses.offset,
})``;

export interface HeaderStyledProps {
  $variant: HeaderClassVariant;
}

/** @deprecated Use `Header`. */
export const HeaderStyled = styled.header.attrs<HeaderStyledProps>(
  ({ $variant }) => ({ className: getHeaderClassName($variant) }),
)``;

export interface HeaderContentProps {
  $variant: HeaderClassVariant;
}

/** @deprecated Use `Header`. */
export const HeaderContent = styled.div.attrs<HeaderContentProps>(
  ({ $variant }) => ({ className: getHeaderContentClassName($variant) }),
)``;

/** @deprecated Use `Header`. */
export const HeaderContainer = styled(Container).attrs({
  className: headerClasses.container,
})``;

export interface HeaderContainerContentProps {
  $screenSize: HeaderScreenSize;
  $variant: HeaderClassVariant;
}

/** @deprecated Use `Header`. */
export const HeaderContainerContent = styled.div.attrs<HeaderContainerContentProps>(
  ({ $screenSize, $variant }) => ({
    className: getHeaderContainerContentClassName($screenSize, $variant),
  }),
)``;

/** @deprecated Use `Header`. */
export const HeaderLeft = styled.div.attrs({
  className: headerClasses.left,
})``;

/** @deprecated Use `Header`. */
export const HeaderCenter = styled.div.attrs({
  className: headerClasses.center,
})``;

/** @deprecated Use `Header`. */
export const HeaderRight = styled.div.attrs({
  className: headerClasses.right,
})``;

/**
 * The link around the logo of a header (`as` a router link works). Its
 * component id is its class (`bh-header__logo-link`), so `${HeaderLogoLink}`
 * in a styled component selects it. Called without a template literal, so
 * that babel-plugin-styled-components doesn't replace the id.
 */
export const HeaderLogoLink = styled.a
  .attrs({ className: headerClasses['logo-link'] })
  .withConfig({ componentId: headerClasses['logo-link'] })({});
