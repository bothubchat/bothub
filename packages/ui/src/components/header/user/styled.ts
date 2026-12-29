import { styled } from 'styled-components';
import { HeaderVariant } from '../types';
import { getHeaderUserClassName } from './class-names';

// HeaderUser renders a plain element with the classes of
// `styles.module.scss`. The styled part below is kept for apps that use it
// directly; it adds those classes and no rules of its own.

export interface HeaderUserStyledProps {
  $variant: HeaderVariant;
  $inMenu: boolean;
}

/** @deprecated Use `HeaderUser`. */
export const HeaderUserStyled = styled.div.attrs<HeaderUserStyledProps>(
  ({ $variant, $inMenu }) => ({
    className: getHeaderUserClassName($variant, $inMenu),
  }),
)``;
