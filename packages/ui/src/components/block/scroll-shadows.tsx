import {
  ScrollbarShadow,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';

/**
 * The shadows of the body's scrollbar: one object for every Block, so that
 * the Scrollbar context doesn't change when a Block rerenders.
 */
export const blockBodyScrollShadows: ScrollbarShadowsProps = {
  size: 90,
  top: <ScrollbarShadow side="top" />,
  bottom: <ScrollbarShadow side="bottom" />,
};
