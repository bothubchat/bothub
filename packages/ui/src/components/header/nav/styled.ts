import { styled } from 'styled-components';
import { HeaderVariant } from '../types';
import { getHeaderNavClassName } from './class-names';

// HeaderNav renders a plain element with the classes of
// `styles.module.scss`. The styled part below is kept for apps that use it
// directly; it adds those classes and no rules of its own.

export interface HeaderNavStyledProps {
  $variant: HeaderVariant;
  $inMenu: boolean;
}

/** @deprecated Use `HeaderNav`. */
export const HeaderNavStyled = styled.nav.attrs<HeaderNavStyledProps>(
  ({ $variant, $inMenu }) => ({
    className: getHeaderNavClassName($variant, $inMenu),
  }),
)``;
