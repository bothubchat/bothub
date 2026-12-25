import { styled } from 'styled-components';
import React from 'react';
import Slider, { SliderProps } from 'rc-slider';
import {
  getRangeSettingsSliderClassName,
  rangeSettingsClasses as classes,
} from './class-names';

// RangeSettings renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept because the package
// exports them (no app uses them): they add those classes and no rules of
// their own. The component id of each one is its class, so a
// `${RangeSettingsSlider}` selector still selects the slider of every
// RangeSettings. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the id.

/** @deprecated Use `RangeSettings` with a `toggle`. */
export const RangeSettingsRoot = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `RangeSettings` with a `toggle`. */
export const RangeSettingsTrack = styled.div
  .attrs({ className: classes.track })
  .withConfig({ componentId: classes.track })({});

export interface RangeSettingsSliderProps {
  $disabled: boolean;
}

/** @deprecated Use `RangeSettings`. */
export const RangeSettingsSlider: React.FC<
  SliderProps<number> & RangeSettingsSliderProps
> = styled(Slider)
  .attrs<RangeSettingsSliderProps>(({ $disabled }) => ({
    className: getRangeSettingsSliderClassName($disabled),
  }))
  .withConfig({ componentId: classes.slider })({});
