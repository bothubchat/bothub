import { styled } from 'styled-components';
import { Scrollbar, ScrollbarShadow } from '@/ui/components/scrollbar';
import { Typography } from '@/ui/components/typography';
import { BlockVariant } from './types';
import {
  blockClasses,
  getBlockBodyClassName,
  getBlockBodyContentClassName,
  getBlockClassName,
  getBlockHeadClassName,
} from './class-names';

// Block renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for apps that use them directly; they
// add those classes and no rules of their own, except the scrollbar.

/**
 * The scrollbar of the body. It keeps its rules here: they override the
 * styles of Scrollbar's content (`height: inherit`), which are
 * styled-components rules too, and win over them by coming later. From an
 * SCSS module, loaded before every styled-components style, they would
 * lose.
 *
 * @deprecated Rendered by `Block`; use `Block`.
 */
export const BlockBodyScrollbarWrapper = styled(Scrollbar).attrs({
  variant: 'secondary',
  scrollShadows: {
    size: 90,
    top: <ScrollbarShadow side="top" />,
    bottom: <ScrollbarShadow side="bottom" />,
  },
})`
  height: 100%;
  overflow: auto;
`;

export interface BlockStyledProps {
  $variant: BlockVariant;
}

/** @deprecated Use `Block`. */
export const BlockStyled = styled.div.attrs<BlockStyledProps>(
  ({ $variant }) => ({ className: getBlockClassName($variant) }),
)``;

export interface BlockHeadProps {
  $toolbar: boolean;
}

/** @deprecated Use `Block` with a `title`. */
export const BlockHead = styled.div.attrs<BlockHeadProps>(({ $toolbar }) => ({
  className: getBlockHeadClassName($toolbar),
}))``;

/** @deprecated Use `Block` with a `title`. */
export const BlockTitle = styled(Typography).attrs({
  component: 'h2',
  variant: 'body-xl-semibold',
})``;

/** @deprecated Use an element of your own in the `toolbar` of a Block. */
export const BlockToolbar = styled.div.attrs({
  className: blockClasses.toolbar,
})``;

/** @deprecated Use an element of your own in the `toolbar` of a Block. */
export const BlockToolbarButtons = styled.div.attrs({
  className: blockClasses['toolbar-buttons'],
})``;

export interface BlockBodyProps {
  $head: boolean;
}

/** @deprecated Use `Block`. */
export const BlockBody = styled.div.attrs<BlockBodyProps>(({ $head }) => ({
  className: getBlockBodyClassName($head),
}))``;

export interface BlockBodyContentProps {
  $head: boolean;
  $fullHeight: boolean;
}

/** @deprecated Use `Block`. */
export const BlockBodyContent = styled.div.attrs<BlockBodyContentProps>(
  ({ $head, $fullHeight }) => ({
    className: getBlockBodyContentClassName($head, $fullHeight),
  }),
)``;
