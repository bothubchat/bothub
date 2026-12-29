import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { EditIcon } from '@/ui/icons/edit';
import {
  bookmarkCardClasses,
  getBookmarkCardClassName,
  getBookmarkCardLineClassName,
  getBookmarkCardLineStyle,
} from './class-names';

// BookmarkCard renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for compatibility:
// they add those classes and no rules of their own. The parts that go into
// the `actions` of a card have the class as their component id, so
// `${BookmarkCardActions}` still selects them; called without a template
// literal, so that babel-plugin-styled-components doesn't replace the id.

export interface BookmarkCardStyledProps {
  $skeleton: boolean;
}

/** @deprecated Use `BookmarkCard`. */
export const BookmarkCardStyled = styled.div.attrs<BookmarkCardStyledProps>(
  ({ $skeleton }) => ({
    className: getBookmarkCardClassName($skeleton),
  }),
)``;

/** @deprecated Use `BookmarkCard`. */
export const BookmarkCardContent = styled.div.attrs({
  className: bookmarkCardClasses.content,
})``;

export interface BookmrakCardLineProps {
  $color?: string;
  $skeleton: boolean;
}

/**
 * @deprecated Use `BookmarkCard`. With `as={Skeleton}` it was the line of a
 * skeleton card.
 */
export const BookmrakCardLine = styled.div.attrs<BookmrakCardLineProps>(
  ({ $skeleton, $color, style }) => ({
    className: getBookmarkCardLineClassName($skeleton),
    style: $skeleton
      ? style
      : { ...style, ...getBookmarkCardLineStyle($color) },
  }),
)``;

/** @deprecated Use `BookmarkCard`. */
export const BookmarkCardMain = styled.div.attrs({
  className: bookmarkCardClasses.main,
})``;

/** @deprecated Use `BookmarkCard`. */
export const BookmarkCardHead = styled.div.attrs({
  className: bookmarkCardClasses.head,
})``;

/** @deprecated Use `BookmarkCard`. */
export const BookmarkCardBody = styled.div.attrs({
  className: bookmarkCardClasses.body,
})``;

/** @deprecated Use `BookmarkCard` with a `name`. */
export const BookmarkCardName = styled(Typography).attrs({
  variant: 'body-m-semibold',
  className: bookmarkCardClasses.name,
})``;

/**
 * The `actions` of a card: shown while the card is hovered (always on a touch
 * screen).
 */
export const BookmarkCardActions = styled.div
  .attrs({ className: bookmarkCardClasses.actions })
  .withConfig({ componentId: bookmarkCardClasses.actions })({});

export const BookmarkCardAction = styled(Button).attrs({
  variant: 'text',
  iconSize: 18,
})``;

export const BookmarkCardEditAction = styled(BookmarkCardAction).attrs({
  children: <EditIcon />,
})``;

export const BookmarkCardDeleteAction = styled(BookmarkCardAction).attrs({
  children: <CloseIcon />,
})``;

/** @deprecated Use `BookmarkCard`. */
export const BookmarkCardChats = styled.div.attrs({
  className: bookmarkCardClasses.chats,
})``;

/** @deprecated Use `BookmarkCard`. */
export const BookmarkCardChatList = styled.div.attrs({
  className: bookmarkCardClasses['chat-list'],
})``;
