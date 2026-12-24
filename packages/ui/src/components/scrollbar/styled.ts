import { styled } from 'styled-components';
import { ScrollbarOverflow, ScrollbarVariant } from './types';
import {
  getScrollbarClassName,
  getScrollbarStyle,
  getScrollbarWrapperClassName,
  scrollbarClasses,
} from './class-names';

// Scrollbar renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for code that assembles a scrollbar by
// hand (MessageBlockScroller) or selects its parts (`> ${ScrollbarContent}`
// in nextjs-client): they add those classes and no rules of their own, and
// their component id is the class of the part, so `${ScrollbarContent}`
// selects every Scrollbar's scrolling element. Called without a template
// literal, so that babel-plugin-styled-components doesn't replace the id.

export interface ScrollbarStyledProps {
  $overflow: ScrollbarOverflow;
}

/**
 * The wrapper Scrollbar renders with `scrollShadows`
 * (`scrollbarWrapperClassName`).
 */
export const ScrollbarStyled = styled.div
  .attrs<ScrollbarStyledProps>(({ $overflow }) => ({
    className: getScrollbarWrapperClassName($overflow),
  }))
  .withConfig({ componentId: scrollbarClasses.wrapper })({});

export interface ScrollbarContentProps {
  $variant: ScrollbarVariant;
  $size: number;
  $disabled: boolean;
  $overflow: ScrollbarOverflow;
}

/**
 * The scrolling element of a Scrollbar (`scrollbarContentClassName`). A
 * size without a class of its own comes inline, merged into `style`.
 */
export const ScrollbarContent = styled.div
  .attrs<ScrollbarContentProps>(
    ({ $variant, $size, $disabled, $overflow }) => ({
      className: getScrollbarClassName({
        variant: $variant,
        size: $size,
        disabled: $disabled,
        overflow: $overflow,
      }),
      style: getScrollbarStyle({
        variant: $variant,
        size: $size,
        disabled: $disabled,
      }),
    }),
  )
  .withConfig({ componentId: scrollbarClasses.root })({});

/** The layer of the shadows in the wrapper. */
export const ScrollbarShadows = styled.div
  .attrs({ className: scrollbarClasses.shadows })
  .withConfig({ componentId: scrollbarClasses.shadows })({});
