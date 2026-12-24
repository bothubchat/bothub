import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { AttachIcon } from '@/ui/icons/attach';
import { Badge } from '@/ui/components/badge';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { themeVar } from '@/ui/theme';
import {
  fileFieldClasses as classes,
  getFileFieldBlockClassName,
  getFileFieldClassName,
} from './class-names';

// FileField renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own. The component id of each one is
// its class, so `${FileFieldBlock}` in a styled component still selects the
// block of every FileField. They are called without a template literal, so
// that babel-plugin-styled-components doesn't replace the id.

export interface FileFieldStyledProps {
  $error: boolean;
  $fullWidth: boolean;
  $disabled: boolean;
  $open: boolean;
}

/** @deprecated Use `FileField`. */
export const FileFieldStyled = styled.div
  .attrs<FileFieldStyledProps>(({ $error, $fullWidth, $disabled, $open }) => ({
    className: getFileFieldClassName({
      error: $error,
      fullWidth: $fullWidth,
      disabled: $disabled,
      open: $open,
    }),
  }))
  .withConfig({ componentId: classes.root })({});

/** The label of a file field: for a `label` node of FileField. */
export const FileFieldLabel = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes.label })
  .withConfig({ componentId: classes.label })({});

export interface FileFieldBlockProps {
  $error: boolean;
  $disabled: boolean;
  $open: boolean;
}

/**
 * The block around the input of a FileField; `${FileFieldBlock}` selects the
 * block of every FileField.
 */
export const FileFieldBlock = styled.label
  .attrs<FileFieldBlockProps>(({ $error, $disabled, $open }) => ({
    className: getFileFieldBlockClassName({
      error: $error,
      disabled: $disabled,
      open: $open,
    }),
  }))
  .withConfig({ componentId: classes.block })({});

/** @deprecated FileField shows it without an `icon`. */
export const FileFieldIcon = styled(AttachIcon).attrs(({ theme }) => ({
  size: 16,
  fill: themeVar(theme, 'colors.base.white'),
}))``;

/** @deprecated Use `FileField`. */
export const FileFieldInput = styled.input
  .attrs({ type: 'file', multiple: true, className: classes.input })
  .withConfig({ componentId: classes.input })({});

/** @deprecated Use `FileField` with a `placeholder`. */
export const FileFieldPlaceholder = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes.placeholder })
  .withConfig({ componentId: classes.placeholder })({});

/** @deprecated Use `FileField` with `files`. */
export const FileFieldFiles = styled.div
  .attrs({ className: classes.files })
  .withConfig({ componentId: classes.files })({});

/** @deprecated Use `FileField` with `files`. */
export const FileFieldFile = styled(Badge).attrs({ brick: true })``;

// TODO(scss): Button is migrated in parallel (wave 2); this wrapper has no
// rules of its own, FileField renders a Button directly.
/** @deprecated Use `FileField` with `files`. */
export const FileFieldFileDeleteButton = styled(Button).attrs({
  variant: 'text',
  iconSize: 12,
  children: <CloseIcon />,
})``;

/** @deprecated Use `FileField` with an `error`. */
export const FileFieldErrorText = styled(Typography)
  .attrs({ variant: 'input-md', className: classes['error-text'] })
  .withConfig({ componentId: classes['error-text'] })({});
