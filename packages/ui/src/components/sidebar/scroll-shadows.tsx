import {
  ScrollbarShadow,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';

/**
 * The shadows of the body of the sidebar. One object for every render, so
 * that the Scrollbar context doesn't change when the sidebar re-renders.
 * Without a color: the shadows of a Scrollbar have the color of the panel
 * (`gray4`) in their CSS.
 */
export const sidebarScrollShadows: ScrollbarShadowsProps = {
  size: 90,
  top: <ScrollbarShadow side="top" />,
  bottom: <ScrollbarShadow side="bottom" />,
};
