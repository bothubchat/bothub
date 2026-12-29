import { styled } from 'styled-components';
import { Button } from '@/ui/components/button';
import { Plus2Icon } from '@/ui/icons/plus-2';
import { Scrollbar } from '@/ui/components/scrollbar';
import { bookmarksClasses } from './class-names';
import { bookmarksScrollShadows } from './shadows';

// Bookmarks renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for compatibility: they add those classes
// and no rules of their own.

/** @deprecated Use `Bookmarks`. */
export const BookmarksStyled = styled.div.attrs({
  className: bookmarksClasses.root,
})``;

/** @deprecated Use `Bookmarks`. */
export const BookmarksContent = styled.div.attrs({
  className: bookmarksClasses.content,
})``;

/** @deprecated Use `Bookmarks`. */
export const BookmarkList = styled.div.attrs({
  className: bookmarksClasses.list,
})``;

/** @deprecated Use `Bookmarks`. */
export const BookmarkListScrollbarWrapper = styled(Scrollbar).attrs({
  variant: 'secondary',
  size: 6,
  isHorizontalScrollbar: true,
  scrollShadows: bookmarksScrollShadows,
  className: bookmarksClasses.scrollbar,
})``;

/** @deprecated Use `Bookmarks`. */
export const BookmarkListContent = styled.div.attrs({
  className: bookmarksClasses['list-content'],
})``;

/** The `add` button of Bookmarks: a Button with a plus. */
export const AddBookmarkButton = styled(Button).attrs({
  children: <Plus2Icon />,
})``;
