import { styled } from 'styled-components';
import type React from 'react';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { Skeleton } from '@/ui/components/skeleton';
import { Chip } from '@/ui/components/chip';
import { LoaderCircularGradientIcon } from '@/ui/icons/loader-circular-gradient';
import { SearchCircleIcon } from '@/ui/icons/search-circle';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { SearchSimpleIcon } from '@/ui/icons/search-simple';
import {
  getSelectFieldArrowClassName,
  getSelectFieldClassName,
  getSelectFieldInputClassName,
  getSelectFieldInputNativeClassName,
  getSelectFieldPlaceholderClassName,
  getSelectFieldSearchIconClassName,
  selectFieldClasses as classes,
  selectFieldInputLeftSideClassName,
  selectFieldProperties,
} from './class-names';

// SelectField renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own. The
// component id of each one is its class, so `${SelectFieldInput}` in a
// styled component still selects the trigger of every SelectField. They are
// called without a template literal, so that babel-plugin-styled-components
// doesn't replace the id.

export interface SelectFieldStyledProps {
  $fullWidth: boolean;
  $disabled: boolean;
}

/** @deprecated Use `SelectField`. */
export const SelectFieldStyled = styled.div
  .attrs<SelectFieldStyledProps>(({ $fullWidth, $disabled }) => ({
    className: getSelectFieldClassName($fullWidth, $disabled),
  }))
  .withConfig({ componentId: classes.root })({});

/** The label of a field: for a `label` node of SelectField. */
export const SelectFieldLabel = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes.label })
  .withConfig({ componentId: classes.label })({});

export interface SelectFieldInputProps {
  $open: boolean;
  $error: boolean;
  $disabled: boolean;
  $skeleton: boolean;
  $blur: boolean;
  $loading: boolean;
  $multiple: boolean;
}

/**
 * The trigger of a SelectField; `${SelectFieldInput}` selects the trigger of
 * every SelectField.
 */
export const SelectFieldInput = styled.div
  .attrs<SelectFieldInputProps>(
    ({ $open, $error, $disabled, $skeleton, $blur, $loading, $multiple }) => ({
      className: getSelectFieldInputClassName({
        open: $open,
        error: $error,
        disabled: $disabled,
        skeleton: $skeleton,
        blur: $blur,
        loading: $loading,
        multiple: $multiple,
      }),
    }),
  )
  .withConfig({ componentId: classes.input })({});

/** @deprecated Use `SelectField`. */
export const SelectFieldInputSide = styled.div
  .attrs({ className: classes['input-side'] })
  .withConfig({ componentId: classes['input-side'] })({});

/** @deprecated Use `SelectField`. */
export const SelectFieldInputLeftSide = styled.div
  .attrs({ className: selectFieldInputLeftSideClassName })
  .withConfig({ componentId: classes['input-left-side'] })({});

export interface SelectFieldSearchIconProps {
  $focus: boolean;
}

/** @deprecated Use `SelectField` with `enableInput` and `inputType="search"`. */
export const SelectFieldSearchIcon = styled(SearchCircleIcon)
  .attrs<SelectFieldSearchIconProps>(({ $focus }) => ({
    size: 16,
    className: getSelectFieldSearchIconClassName($focus),
  }))
  .withConfig({ componentId: classes['search-icon'] })({});

/**
 * @deprecated Use `SelectField` with `enableInput`, `inputType="search"` and
 * `searchSampleIcon`.
 */
export const SelectFieldSearchSimpleIcon = styled(SearchSimpleIcon)
  .attrs<SelectFieldSearchIconProps>(({ $focus }) => ({
    size: 16,
    className: getSelectFieldSearchIconClassName($focus),
  }))
  .withConfig({ componentId: classes['search-icon'] })({});

/** @deprecated Use `SelectField` with `enableInput`. */
export const SelectFieldInputNative = styled.input
  .attrs(({ disabled }) => ({
    className: getSelectFieldInputNativeClassName(!!disabled),
  }))
  .withConfig({ componentId: classes['input-native'] })({});

/** @deprecated Use `SelectField` with `clearable`. */
export const SelectFieldClearButton = styled(Button)
  .attrs({
    variant: 'text',
    iconSize: 12,
    children: <CloseIcon />,
    className: classes['clear-button'],
  })
  .withConfig({ componentId: classes['clear-button'] })({});

/** @deprecated Use `SelectField`. */
export const SelectFieldValue = styled.span
  .attrs({ className: classes.value })
  .withConfig({ componentId: classes.value })({});

/** @deprecated Use `SelectField`. */
export const SelectFieldValueText = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes['value-text'] })
  .withConfig({ componentId: classes['value-text'] })({});

export interface SelectFieldValueColorProps {
  $color: string;
}

/** @deprecated Use `SelectField` with a value that has a `color`. */
export const SelectFieldValueColor = styled.span
  .attrs<SelectFieldValueColorProps>(({ $color, style }) => ({
    className: classes['value-color'],
    style: {
      [selectFieldProperties.valueColor]: $color,
      ...style,
    } as React.CSSProperties,
  }))
  .withConfig({ componentId: classes['value-color'] })({});

/** @deprecated Use `SelectField`. */
export const SelectFieldColorValueText = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes['color-value-text'] })
  .withConfig({ componentId: classes['color-value-text'] })({});

/** @deprecated Use `SelectField` with `multiple`. */
export const SelectFieldValues = styled.div
  .attrs({ className: classes.values })
  .withConfig({ componentId: classes.values })({});

/** @deprecated Use `SelectField` with `multiple`. */
export const SelectFieldValueList = styled.div
  .attrs({ className: classes['value-list'] })
  .withConfig({ componentId: classes['value-list'] })({});

/** @deprecated Use `SelectField` with `multiple` (its values are Chips). */
export const SelectFieldValueListItem = styled(Chip)``;

export interface SelectFieldPlaceholderProps {
  $open: boolean;
}

/** @deprecated Use `SelectField` with `placeholder`. */
export const SelectFieldPlaceholder = styled(Typography)
  .attrs<SelectFieldPlaceholderProps>(({ $open }) => ({
    variant: 'input-sm',
    className: getSelectFieldPlaceholderClassName($open),
  }))
  .withConfig({ componentId: classes.placeholder })({});

/** @deprecated Use `SelectField` with `loading`. */
export const SelectFieldLoader = styled(LoaderCircularGradientIcon)``;

/** @deprecated Use `SelectField`. */
export const SelectFieldArrow = styled(ArrowDownIcon)
  .attrs<{ $isOpen?: boolean }>(({ $isOpen }) => ({
    size: 16,
    className: getSelectFieldArrowClassName(!!$isOpen),
  }))
  .withConfig({ componentId: classes.arrow })({});

/** @deprecated Use `SelectField` with `error`. */
export const SelectFieldErrorText = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes['error-text'] })
  .withConfig({ componentId: classes['error-text'] })({});

/** @deprecated Use `SelectField` with `skeleton`. */
export const SelectFieldSkeleton = styled(Skeleton)
  .attrs({ className: classes.skeleton })
  .withConfig({ componentId: classes.skeleton })({});
