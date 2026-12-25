import { styled } from 'styled-components';
import type React from 'react';
import type { ThemeMode } from '@/ui/theme';
import { ButtonCorner, ButtonSize, ButtonVariant } from './types';
import {
  buttonClasses,
  buttonProperties,
  getButtonClassName,
  getButtonTextClassName,
} from './class-names';

// Button renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own.

export interface ButtonStyledProps {
  $icon: boolean;
  $variant: ButtonVariant;
  $size: ButtonSize;
  $corner: ButtonCorner;
  $fullWidth: boolean;
  $iconFill?: string;
  $skeleton: boolean;
  $disabled: boolean;
  $disableHoverColor: boolean;
  $color?: string;
  /** Mode of the current theme. */
  $mode: ThemeMode;
}

/**
 * @deprecated Use `Button`. Its component id is the class of every button
 * (`bh-button`), so `${ButtonStyled}` in a styled component still selects
 * every Button. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const ButtonStyled = styled.button
  .attrs<ButtonStyledProps>(
    ({
      $icon,
      $variant,
      $size,
      $corner,
      $fullWidth,
      $iconFill,
      $skeleton,
      $disabled,
      $disableHoverColor,
      $color,
      $mode,
      style,
    }) => {
      const iconFill =
        $variant === 'text' &&
        $icon &&
        !$disabled &&
        !$disableHoverColor &&
        Boolean($iconFill);

      return {
        className: getButtonClassName({
          variant: $variant,
          size: $size,
          corner: $corner,
          icon: $icon,
          fullWidth: $fullWidth,
          skeleton: $skeleton,
          disabled: $disabled,
          disableHoverColor: $disableHoverColor,
          colored: Boolean($color),
          iconFill,
          light: $mode === 'light',
        }),
        style:
          $color || iconFill
            ? ({
                ...style,
                ...($color && { [buttonProperties.color]: $color }),
                ...(iconFill && { [buttonProperties.iconFill]: $iconFill }),
              } as React.CSSProperties)
            : style,
      };
    },
  )
  .withConfig({ componentId: buttonClasses.root })({});

export interface ButtonTextProps {
  $variant: ButtonVariant;
  $size: ButtonSize;
  $disabled: boolean;
}

/**
 * The label of a button, for children that aren't a plain string. Its
 * component id is the class Button gives its own label
 * (`bh-button__label`), so `${ButtonText}` in a styled component selects
 * both. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const ButtonText = styled.span
  .attrs<ButtonTextProps>(({ $variant, $size, $disabled }) => ({
    className: getButtonTextClassName($variant, $size, $disabled),
  }))
  .withConfig({ componentId: buttonClasses.label })({});
