import { styled } from 'styled-components';
import { Container } from '../container';
import { Typography } from '../typography';
import { footerClasses, footerMainColumnClassName } from './class-names';

// Footer renders plain elements with the classes of `styles.module.scss`.
// The parts apps compose a footer of are thin styled wrappers that add the
// class of the part and no rules of their own: their component id is that
// class, so `${FooterNavLink}` in a styled component selects the part, and
// `styled(FooterNavLink)` and `as` work as before. Called without a
// template literal, so that babel-plugin-styled-components doesn't replace
// the ids.

/** @deprecated Use `Footer`. */
export const FooterStyled = styled.footer.attrs({
  className: footerClasses.root,
})``;

/** @deprecated Use `Footer`. */
export const FooterContainer = styled(Container).attrs({
  className: footerClasses.container,
})``;

export const FooterLogoLink = styled.a
  .attrs({ className: footerClasses['logo-link'] })
  .withConfig({ componentId: footerClasses['logo-link'] })({});

export const FooterColumn = styled.div
  .attrs({ className: footerClasses.column })
  .withConfig({ componentId: footerClasses.column })({});

export const FooterColumnLabel = styled(Typography)
  .attrs({ className: footerClasses['column-label'] })
  .withConfig({ componentId: footerClasses['column-label'] })({});

export const FooterNav = styled.nav
  .attrs({ className: footerClasses.nav })
  .withConfig({ componentId: footerClasses.nav })({});

export const FooterText = styled(Typography)
  .attrs({ className: footerClasses.text })
  .withConfig({ componentId: footerClasses.text })({});

export const FooterNavLink = styled.a
  .attrs({ className: footerClasses['nav-link'] })
  .withConfig({ componentId: footerClasses['nav-link'] })({});

/** @deprecated Use `Footer`. */
export const FooterMainColumn = styled.div.attrs({
  className: footerMainColumnClassName,
})``;
