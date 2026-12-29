import { styled } from 'styled-components';
import React from 'react';
import Slider, { SliderProps } from 'rc-slider';
import { Typography } from '@/ui/components/typography';
import { Skeleton } from '@/ui/components/skeleton';
import { RangeFieldValue } from './types';
import {
  getRangeFieldClassName,
  getRangeFieldRangeClassName,
  getRangeFieldThumbClassName,
  rangeFieldClasses as classes,
} from './class-names';

// RangeField renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own. The
// component id of each one is its class, so `${RangeFieldRange}` in a
// styled component still selects the slider of every RangeField. They are
// called without a template literal, so that
// babel-plugin-styled-components doesn't replace the id.

export interface RangeFieldStyledProps {
  $fullWidth: boolean;
  $disabled: boolean;
}

/** @deprecated Use `RangeField`. */
export const RangeFieldStyled = styled.div
  .attrs<RangeFieldStyledProps>(({ $fullWidth, $disabled }) => ({
    className: getRangeFieldClassName($fullWidth, $disabled),
  }))
  .withConfig({ componentId: classes.root })({});

/** The label of a range field: for a `label` node of RangeField. */
export const RangeFieldLabel = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes.label })
  .withConfig({ componentId: classes.label })({});

/** @deprecated Use `RangeField` with `formatValue`. */
export const RangeFieldFormattedValue = styled.div
  .attrs({ className: classes['formatted-value'] })
  .withConfig({ componentId: classes['formatted-value'] })({});

export interface RangeFieldRangeTrackProps {
  $disabled: boolean;
}

/**
 * The rc-slider of a RangeField. It styles the track given the class
 * `custom-track` (`classNames={{ track: 'custom-track' }}`).
 *
 * @deprecated Use `RangeField`.
 */
export const RangeFieldRange: React.FC<
  SliderProps<RangeFieldValue> & RangeFieldRangeTrackProps
> = styled(Slider)
  .attrs<RangeFieldRangeTrackProps>(({ $disabled }) => ({
    className: getRangeFieldRangeClassName($disabled),
  }))
  .withConfig({ componentId: classes.range })({});

/** @deprecated Use `RangeField` with `skeleton`. */
export const RangeFieldSkeleton = styled(Skeleton)
  .attrs({ className: classes.skeleton })
  .withConfig({ componentId: classes.skeleton })({});

export interface RangeFieldRangeThumbProps {
  $disabled: boolean;
  $x?: number;
}

/** @deprecated Use `RangeField`. */
export const RangeFieldRangeThumb = styled.span
  .attrs<RangeFieldRangeThumbProps>(({ $disabled }) => ({
    className: getRangeFieldThumbClassName($disabled),
  }))
  .withConfig({ componentId: classes.thumb })({});

/** @deprecated Use `RangeField` with an `error`. */
export const RangeFieldErrorText = styled(Typography)
  .attrs({ variant: 'input-sm', className: classes['error-text'] })
  .withConfig({ componentId: classes['error-text'] })({});
