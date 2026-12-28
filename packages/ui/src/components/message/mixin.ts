import { css } from 'styled-components';

/**
 * What shows under a bubble of the user only on hover or from the keyboard;
 * a touch screen has no hover: there it always shows. For the styled
 * components of an app: Message itself uses the `reveal` class of
 * `styles.module.scss` with the same rules.
 */
export const messageRevealOnHover = css`
  @media (hover: hover) and (pointer: fine) {
    opacity: 0;
    transition: opacity 120ms ease-out;
    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }
`;
