import { css } from 'styled-components';
import { themeVar } from '@/ui/theme';

/**
 * The scrollbar of the page for a styled component (the global style, the
 * code of a message). A styled-components mixin in a module of its own,
 * exported from the package root: Scrollbar, styled with an SCSS module,
 * doesn't load it. Its SCSS twin is `bh.scrollbar` (styles/scss).
 */
export const ScrollbarStyle = css`
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
    background: ${({ theme }) => themeVar(theme, 'colors.grayScale.gray4')};
  }
  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => themeVar(theme, 'colors.accent.primaryLight')};
  }
  &::-webkit-scrollbar-track {
    background: ${({ theme }) => themeVar(theme, 'colors.grayScale.gray5')};
  }
  &::-webkit-scrollbar-corner {
    display: none;
  }
`;
