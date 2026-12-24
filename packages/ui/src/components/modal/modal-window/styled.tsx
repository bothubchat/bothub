import { styled } from 'styled-components';
import { Scrollbar, ScrollbarShadow } from '@/ui/components/scrollbar';
import { themeVar } from '@/ui/theme';

/**
 * The scrollbar of the body with `scrollbar`. It keeps its rules here: they
 * override the styles of Scrollbar's content (`width` and `height:
 * inherit`), which are styled-components rules too, and win over them by
 * coming later. From an SCSS module, loaded before every styled-components
 * style, they would lose.
 *
 * TODO(scss): once Scrollbar is an SCSS module, move the rules to
 * `styles.module.scss` and import `scrollbar/styles.module.scss` first.
 */
export const ModalWindowBodyScrollbarWrapper = styled(Scrollbar).attrs(
  ({ theme }) => ({
    variant: 'secondary',
    scrollShadows: {
      color: themeVar(theme, 'colors.grayScale.gray3'),
      top: <ScrollbarShadow side="top" />,
      bottom: <ScrollbarShadow side="bottom" />,
    },
  }),
)`
  display: flex;
  width: 100%;
  height: 100%;
  max-height: 80vh;
`;
