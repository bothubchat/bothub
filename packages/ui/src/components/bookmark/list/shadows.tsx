import { ScrollbarShadow } from '@/ui/components/scrollbar';

// The shadows of the bookmark Scrollbar. A module constant, as the attrs of
// the former styled part: the context of the Scrollbar doesn't change when
// the list rerenders.
export const bookmarksScrollShadows = {
  left: <ScrollbarShadow side="left" />,
  right: <ScrollbarShadow side="right" />,
};
