import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Skeleton } from '@/ui/components/skeleton';
import {
  getTextAreaFieldBlockClassName,
  getTextAreaFieldClassName,
  textAreaFieldClasses as classes,
} from './class-names';

// TextAreaField renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own. The
// component id of each one is its class, so `${TextAreaFieldBlock}` in a
// styled component still selects the block of every TextAreaField. They
// are called without a template literal, so that
// babel-plugin-styled-components doesn't replace the id.

export interface TextAreaFieldStyledProps {
  $fullWidth: boolean;
  $disabled: boolean;
}

/** @deprecated Use `TextAreaField`. */
export const TextAreaFieldStyled = styled.div
  .attrs<TextAreaFieldStyledProps>(({ $fullWidth, $disabled }) => ({
    className: getTextAreaFieldClassName($fullWidth, $disabled),
  }))
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `TextAreaField` with a `label`. */
export const TextAreaFieldLabel = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes.label })
  .withConfig({ componentId: classes.label })({});

export interface TextAreaFieldBlockProps {
  $focus: boolean;
  $error: boolean;
  $disabled: boolean;
  $skeleton: boolean;
  $glow?: boolean;
}

/**
 * The block around the textarea, for `renderTextAreaBlock` of
 * TextAreaField; also a selector for the block of every TextAreaField.
 */
export const TextAreaFieldBlock = styled.div
  .attrs<TextAreaFieldBlockProps>(
    ({ $focus, $error, $disabled, $skeleton, $glow }) => ({
      className: getTextAreaFieldBlockClassName({
        focus: $focus,
        error: $error,
        disabled: $disabled,
        skeleton: $skeleton,
        glow: $glow,
      }),
    }),
  )
  .withConfig({ componentId: classes.block })({});

/** @deprecated Use `TextAreaField` with `skeleton`. */
export const TextAreaFieldSkeleton = styled(Skeleton)
  .attrs({ width: 160, height: 18, className: classes.skeleton })
  .withConfig({ componentId: classes.skeleton })({});

/** The textarea, for `renderTextAreaBlock` of TextAreaField. */
export const TextAreaFieldTextArea = styled.textarea
  .attrs({ className: classes.textarea })
  .withConfig({ componentId: classes.textarea })({});

/** @deprecated Use `TextAreaField` with an `error`. */
export const TextAreaFieldErrorText = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes['error-text'] })
  .withConfig({ componentId: classes['error-text'] })({});
