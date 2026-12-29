import { styled } from 'styled-components';
import type React from 'react';
import { animated } from '@react-spring/web';
import { SelectFieldPlacement, SelectFieldSize } from '../types';
import { ScrollableTabs } from '@/ui/components/scrollable-tabs';
import { TextField } from '@/ui/components/text-field';
import {
  getSelectModalClassName,
  getSelectModalGroupsClassName,
  getSelectModalPositionWrapperClassName,
  getSelectModalWidthStyle,
  selectModalClasses as classes,
} from './class-names';

// SelectModal renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own, with
// their class as component id. They are called without a template literal,
// so that babel-plugin-styled-components doesn't replace the id.

export interface SelectModalStyledProps {
  $contentWidth?: number;
  $isOpen: boolean;
  $disablePortal?: boolean;
  $placement: SelectFieldPlacement;
}

/**
 * @deprecated Use `SelectModal`. `$contentWidth` has never changed the
 * styles (a `width: 100%` of the same rule won over it).
 */
export const SelectModalStyled = styled(animated.div)
  .attrs<SelectModalStyledProps>(({ $isOpen, $disablePortal, $placement }) => ({
    className: getSelectModalClassName($isOpen, $disablePortal, $placement),
  }))
  .withConfig({ componentId: classes.root })({});

export interface SelectModalPositionWrapperProps {
  $blur: boolean;
  $placement: SelectFieldPlacement;
  $width?: string;
  $compactWidth?: boolean;
}

/** @deprecated Use `SelectModal`. */
export const SelectModalPositionWrapper = styled.div
  .attrs<SelectModalPositionWrapperProps>(
    ({ $blur, $placement, $width, $compactWidth, style }) => {
      const widthStyle = getSelectModalWidthStyle($width, $compactWidth);

      return {
        className: getSelectModalPositionWrapperClassName({
          blur: $blur,
          placement: $placement,
          width: $width,
          compactWidth: $compactWidth,
        }),
        style: widthStyle
          ? ({ ...widthStyle, ...style } as React.CSSProperties)
          : style,
      };
    },
  )
  .withConfig({ componentId: classes['position-wrapper'] })({});

/** @deprecated Use `SelectModal`. */
export const SelectModalContent = styled.div
  .attrs({ className: classes.content })
  .withConfig({ componentId: classes.content })({});

export interface SelectModalGroupsProps {
  $size: SelectFieldSize;
}

/** @deprecated Use `SelectModal`. */
export const SelectModalGroups = styled.div
  .attrs<SelectModalGroupsProps>(({ $size }) => ({
    className: getSelectModalGroupsClassName($size),
  }))
  .withConfig({ componentId: classes.groups })({});

/** @deprecated Use `SelectModal` with `tabs`. */
export const SelectModalTabsContainer = styled.div
  .attrs({ className: classes['tabs-container'] })
  .withConfig({ componentId: classes['tabs-container'] })({});

/**
 * @deprecated Use `SelectModal` with `tabs`. ScrollableTabs takes no
 * `className`: this part has never had styles of its own.
 */
export const SelectModalTabs = styled(ScrollableTabs).attrs({
  variant: 'secondary',
  component: 'button',
})``;

/** @deprecated Use `SelectModal` with `search`. */
export const SelectModalSearch = styled(TextField)
  .attrs({
    fullWidth: true,
    variant: 'secondary',
    className: classes.search,
  })
  .withConfig({ componentId: classes.search })({});

/** @deprecated Use `SelectModal` with `after`. */
export const SelectModalAfter = styled.div
  .attrs({ className: classes.after })
  .withConfig({ componentId: classes.after })({});
