import { styled } from 'styled-components';
import React from 'react';
import { animated } from '@react-spring/web';
import { Typography } from '@/ui/components/typography';
import { Image } from '@/ui/components/image';
import { TooltipAlign, TooltipPlacement, TooltipVariant } from './types';
import {
  getTooltipBlockClassName,
  getTooltipBlockStyle,
  getTooltipClassName,
  tooltipClasses,
} from './class-names';

// Tooltip renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own, but TooltipImage. The parts
// Tooltip renders itself have the class as their component id, so
// `${TooltipLabel}` and the like in a styled component still select those of
// Tooltip too. They are called without a template literal, so that
// babel-plugin-styled-components doesn't replace the id.

export interface TooltipStyledProps {
  $placement: TooltipPlacement;
  $align: TooltipAlign;
  $inverted?: boolean;
  ref: React.RefObject<HTMLDivElement>;
}

/** @deprecated Use `Tooltip`. */
export const TooltipStyled = styled(animated.div)
  .attrs<TooltipStyledProps>(({ $placement, $align, $inverted = false }) => ({
    className: getTooltipClassName($placement, $align, $inverted),
  }))
  .withConfig({ componentId: tooltipClasses.root })({});

export interface TooltipBlockProps {
  $variant: TooltipVariant;
  $contentWidth?: number;
}

/** @deprecated Use `Tooltip`. */
export const TooltipBlock = styled.span
  .attrs<TooltipBlockProps>(({ $variant, $contentWidth, style }) => {
    const widthStyle = getTooltipBlockStyle($contentWidth);

    return {
      className: getTooltipBlockClassName($variant, $contentWidth),
      style: widthStyle ? { ...style, ...widthStyle } : style,
    };
  })
  .withConfig({ componentId: tooltipClasses.block })({});

/** The text of a tooltip label, a Typography `body-s-medium`. */
export const TooltipLabel = styled(Typography)
  .attrs({
    variant: 'body-s-medium',
    className: tooltipClasses.label,
  })
  .withConfig({ componentId: tooltipClasses.label })({});

/** @deprecated Use `Tooltip` with `markdown`. */
export const TooltipMarkdown = styled.div
  .attrs({ className: tooltipClasses.markdown })
  .withConfig({ componentId: tooltipClasses.markdown })({});

/** Bold text in a tooltip label, a Typography `body-s-semibold`. */
export const TooltipLabelBold = styled(Typography)
  .attrs({
    variant: 'body-s-semibold',
    className: tooltipClasses['label-bold'],
  })
  .withConfig({ componentId: tooltipClasses['label-bold'] })({});

/** @deprecated Use `Tooltip` with `markdown`: it renders code so. */
export const TooltipCode = styled(Typography)
  .attrs({
    component: 'code',
    variant: 'body-s-medium',
    className: tooltipClasses.code,
  })
  .withConfig({ componentId: tooltipClasses.code })({});

/** @deprecated Lay out the label yourself. */
export const TooltipColumn = styled.div.attrs({
  className: tooltipClasses.column,
})``;

/**
 * An image in a tooltip label. Still a styled component with its own rule
 * (TODO(scss)): its radius overrides the `border-radius: 0px` of the Image
 * skeleton, a rule of the Image module with the same specificity. A
 * styled-components rule always comes after the static CSS, so it wins as
 * before; a class of the tooltip module would depend on the order bundlers
 * put the CSS of two modules in, which Storybook's chunks already reverse.
 */
export const TooltipImage = styled(Image)`
  border-radius: 4px;
`;
