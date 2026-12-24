import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Skeleton } from '@/ui/components/skeleton';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { Variant } from './types';
import {
  getTextFieldBlockClassName,
  getTextFieldClassName,
  getTextFieldInputClassName,
  textFieldClasses as classes,
} from './class-names';

// TextField renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own. The component id of each one is
// its class, so `${TextFieldBlock}` in a styled component still selects the
// block of every TextField. They are called without a template literal, so
// that babel-plugin-styled-components doesn't replace the id.

export interface VariantProps {
  $variant: Variant;
}

export interface TextFieldStyledProps {
  $fullWidth: boolean;
  $disabled: boolean;
}

/** @deprecated Use `TextField`. */
export const TextFieldStyled = styled.div
  .attrs<TextFieldStyledProps>(({ $fullWidth, $disabled }) => ({
    className: getTextFieldClassName($fullWidth, $disabled),
  }))
  .withConfig({ componentId: classes.root })({});

/** The label of a field: for a `label` node of TextField. */
export const TextFieldLabel = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes.label })
  .withConfig({ componentId: classes.label })({});

export interface TextFieldBlockProps extends VariantProps {
  $error: boolean;
  /** Forces the focus styles; real focus is styled with :focus-within */
  $focus?: boolean;
  /** Forces the hover styles; real hover is styled with :hover */
  $hover?: boolean;
  $disabled: boolean;
  $skeleton: boolean;
}

/**
 * The block around the input of a TextField; `${TextFieldBlock}` selects the
 * block of every TextField.
 */
export const TextFieldBlock = styled.label
  .attrs<TextFieldBlockProps>(
    ({ $variant, $error, $focus, $hover, $disabled, $skeleton }) => ({
      className: getTextFieldBlockClassName({
        variant: $variant,
        error: $error,
        focus: $focus,
        hover: $hover,
        disabled: $disabled,
        skeleton: $skeleton,
      }),
    }),
  )
  .withConfig({ componentId: classes.block })({});

/** @deprecated Use `TextField`. */
export const TextFieldInput = styled.input
  .attrs<VariantProps>(({ $variant }) => ({
    className: getTextFieldInputClassName($variant),
  }))
  .withConfig({ componentId: classes.input })({});

/** @deprecated Use `TextField` with `type="color"`. */
export const TextFieldColor = styled.label
  .attrs({ className: classes.color })
  .withConfig({ componentId: classes.color })({});

/** @deprecated Use `TextField` with `type="color"`. */
export const TextFieldColorInput = styled.input
  .attrs({ type: 'color', className: classes['color-input'] })
  .withConfig({ componentId: classes['color-input'] })({});

export interface TextFieldColorPreviewProps {
  /** Prefer `style={{ background }}`: every color creates a new CSS class */
  $color?: string;
}

/** @deprecated Use `TextField` with `type="color"`. */
export const TextFieldColorPreview = styled.span
  .attrs<TextFieldColorPreviewProps>(({ $color, style }) => ({
    className: classes['color-preview'],
    // An inline background, as `style` always won over `$color`.
    ...($color && { style: { background: $color, ...style } }),
  }))
  .withConfig({ componentId: classes['color-preview'] })({});

export interface TextFieldClearButtonProps {
  $big: boolean;
}

// TODO(scss): Button is migrated in parallel (wave 2). This wrapper and the
// Button TextField renders have no rules of their own, only the
// `clear-button` class the block's visibility rules select; after the
// merge, check that Button still passes `className` on.
/**
 * The clear button of a TextField, a Button with no rules of its own;
 * `${TextFieldClearButton}` selects the clear button of every TextField.
 */
export const TextFieldClearButton = styled(Button)
  .attrs<TextFieldClearButtonProps>(({ $big }) => ({
    variant: 'text',
    iconSize: $big ? 16 : 12,
    children: <CloseIcon />,
    className: classes['clear-button'],
  }))
  .withConfig({ componentId: classes['clear-button'] })({});

/** @deprecated Use `TextField` with `type="password"`. */
export const TextFieldShowpassButton = styled.button
  .attrs({ className: classes['showpass-button'] })
  .withConfig({ componentId: classes['showpass-button'] })({});

/** The error text of a field, as TextField shows its `error`. */
export const TextFieldErrorText = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes['error-text'] })
  .withConfig({ componentId: classes['error-text'] })({});

/** @deprecated Use `TextField` with `skeleton`. */
export const TextFieldSkeleton = styled(Skeleton)
  .attrs({ className: classes.skeleton })
  .withConfig({ componentId: classes.skeleton })({});
