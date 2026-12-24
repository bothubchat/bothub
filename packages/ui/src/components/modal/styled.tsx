import { styled } from 'styled-components';
import { Scrollbar } from '@/ui/components/scrollbar';

/**
 * The layer of a Modal with `scrollModal`: a Scrollbar with the classes of
 * `styles.module.scss`. It keeps `position: fixed` here: that overrides the
 * styles of Scrollbar's content (`position: relative`), which are
 * styled-components rules too, and wins over them by coming later. From an
 * SCSS module, loaded before every styled-components style, it would lose.
 *
 * TODO(scss): once Scrollbar is an SCSS module, render Scrollbar with the
 * classes and import `scrollbar/styles.module.scss` before the modal's.
 */
export const ModalScrollbar = styled(Scrollbar)`
  position: fixed;
`;
