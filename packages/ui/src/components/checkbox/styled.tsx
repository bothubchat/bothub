import { styled } from 'styled-components';
import { CheckSmallIcon } from '@/ui/icons/check-small';
import { Typography } from '@/ui/components/typography';
import { Skeleton } from '@/ui/components/skeleton';
import {
  checkboxClasses,
  getCheckboxBlockStyle,
  getCheckboxClassName,
  getCheckboxInputClassName,
  getCheckboxSkeletonProps,
} from './class-names';

// Checkbox renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own.

export type CheckedColor = { $checkedColor?: string };

export interface CheckboxStyledProps {
  $disabled: boolean;
  $fullWidth: boolean;
  $rowReverse?: boolean;
  $displayFlex?: boolean;
  $preventScrollOnFocus?: boolean;
}

/**
 * `${CheckboxStyled}` selects the root of every Checkbox (client does).
 *
 * @deprecated Use `Checkbox`.
 */
export const CheckboxStyled = styled.label
  .attrs<CheckboxStyledProps>(
    ({
      $disabled,
      $fullWidth,
      $rowReverse,
      $displayFlex,
      $preventScrollOnFocus,
    }) => ({
      className: getCheckboxClassName({
        displayFlex: $displayFlex,
        disabled: $disabled,
        fullWidth: $fullWidth,
        rowReverse: $rowReverse,
        preventScrollOnFocus: $preventScrollOnFocus,
      }),
    }),
  )
  .withConfig({ componentId: checkboxClasses.root })({});

/**
 * @deprecated Rendered by `Checkbox`; use `Checkbox` with `checkedIcon` and
 * `checkedColor`. Its component id is the class of the block of a Checkbox
 * (`bh-checkbox__block`), so `${CheckboxBlock}` in a styled component still
 * selects it. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const CheckboxBlock = styled.span
  .attrs<CheckedColor>(({ $checkedColor }) => ({
    className: checkboxClasses.block,
    style: getCheckboxBlockStyle($checkedColor),
  }))
  .withConfig({ componentId: checkboxClasses.block })({});

/** @deprecated Use `Checkbox` with `skeleton`. */
export const CheckboxBlockSkeleton = styled(Skeleton).attrs<{ $size: number }>(
  ({ $size }) => getCheckboxSkeletonProps($size),
)``;

/**
 * The label of a checkbox, a Typography `input-sm`, for a `label` that
 * isn't a plain string. Its component id is the class Checkbox gives its
 * own label (`bh-checkbox__label`), so `${CheckboxLabel}` in a styled
 * component selects both. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const CheckboxLabel = styled(Typography)
  .attrs({ variant: 'input-sm', className: checkboxClasses.label })
  .withConfig({ componentId: checkboxClasses.label })({});

/** @deprecated Rendered by `Checkbox`; use `Checkbox` with `checkedIcon`. */
export const CheckboxCheckedIcon = styled(CheckSmallIcon).attrs({
  className: checkboxClasses.icon,
  defaultColor: undefined,
})``;

/**
 * @deprecated Rendered by `Checkbox`; use `Checkbox`. The checked color is
 * the `$checkedColor` of the CheckboxBlock after it.
 */
export const CheckboxInput = styled.input.attrs<
  CheckedColor & { $preventScrollOnFocus?: boolean }
>(({ $preventScrollOnFocus }) => ({
  className: getCheckboxInputClassName($preventScrollOnFocus),
}))``;
