import React from 'react';
import Slider, { SliderProps } from 'rc-slider';
import { part } from '@/ui/utils/part';
import { RangeFieldValue } from './types';
import { getRangeFieldRangeClassName } from './class-names';

export interface RangeFieldRangeTrackProps {
  $disabled: boolean;
}

/**
 * The rc-slider of a RangeField. It styles the track given the class
 * `custom-track` (`classNames={{ track: 'custom-track' }}`).
 */
export const RangeFieldRange = part(
  Slider as React.FC<SliderProps<RangeFieldValue>>,
)<RangeFieldRangeTrackProps>(({ $disabled }) => ({
  className: getRangeFieldRangeClassName($disabled),
}));
