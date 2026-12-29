import { styled } from 'styled-components';
import type React from 'react';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { Typography } from '../typography';
import { Variant } from './types';
import {
  badgeSelectDropdownClasses as classes,
  getBadgeSelectDropdownArrowClassName,
  getBadgeSelectDropdownClassName,
  getBadgeSelectDropdownStyle,
} from './class-names';

// BadgeSelectDropdown renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own, with
// their class as component id. They are called without a template literal,
// so that babel-plugin-styled-components doesn't replace the id.

/**
 * @deprecated Use `BadgeSelectDropdown`. `$variant` has never changed the
 * styles.
 */
export const BadgeSelectDropdownTrigger = styled.button
  .attrs<{
    $active: boolean;
    $variant: Variant;
    $colorButtonOpened?: string;
  }>(({ $active, $colorButtonOpened, style }) => {
    const colorStyle = getBadgeSelectDropdownStyle($colorButtonOpened);

    return {
      className: getBadgeSelectDropdownClassName($active, $colorButtonOpened),
      style: colorStyle
        ? ({ ...colorStyle, ...style } as React.CSSProperties)
        : style,
    };
  })
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `BadgeSelectDropdown`. */
export const BadgeSelectDropdownSpanStyled = styled(Typography)
  .attrs({ variant: 'body-s-medium', className: classes.text })
  .withConfig({ componentId: classes.text })({});

/** @deprecated Use `BadgeSelectDropdown`. */
export const BadgeSelectDropdownTogglerArrow = styled(ArrowDownIcon)
  .attrs<{ $open: boolean }>(({ $open }) => ({
    size: 16,
    className: getBadgeSelectDropdownArrowClassName($open === true),
  }))
  .withConfig({ componentId: classes.arrow })({});
