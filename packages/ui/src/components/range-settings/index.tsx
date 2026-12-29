import React, { useCallback, useState } from 'react';
import Slider from 'rc-slider';
import type { RangeSettingsProps, RangeSettingsValue } from './types';
import {
  getRangeSettingsSliderClassName,
  rangeSettingsClasses as classes,
} from './class-names';

function defaultSingle(min: number, max: number, step: number | null): number {
  const raw = min + (max - min) / 2;
  if (step == null || step <= 0) {
    return Math.min(max, Math.max(min, raw));
  }
  const n = Math.round((raw - min) / step);
  return Math.min(max, Math.max(min, min + n * step));
}

function normalizeValue(
  next: number | number[],
  fallback: number,
): RangeSettingsValue {
  if (typeof next === 'number') {
    return next;
  }
  if (Array.isArray(next) && next.length > 0) {
    return next[0];
  }
  return fallback;
}

/**
 * A slider of a setting with its value in the handle, and an optional
 * element (a Switch) next to it. Styled with an SCSS module.
 */
export const RangeSettings: React.FC<RangeSettingsProps> = ({
  className,
  toggle,
  min = 0,
  max = 100,
  step = 1,
  value: valueProp,
  defaultValue,
  disabled = false,
  valueFormatter,
  onChange,
  onChangeComplete,
}) => {
  const isControlled = valueProp !== undefined;
  const [uncontrolled, setUncontrolled] = useState<RangeSettingsValue>(
    () => defaultValue ?? defaultSingle(min, max, step),
  );

  const value = isControlled ? valueProp : uncontrolled;

  const handleChange = useCallback(
    (next: number | number[]) => {
      const nextValue = normalizeValue(next, value);
      if (!isControlled) {
        setUncontrolled(nextValue);
      }
      onChange?.(nextValue);
    },
    [isControlled, onChange, value],
  );

  const handleChangeComplete = useCallback(
    (next: number | number[]) => {
      onChangeComplete?.(normalizeValue(next, value));
    },
    [onChangeComplete, value],
  );

  const sliderClassName = getRangeSettingsSliderClassName(disabled);
  const slider = (
    <Slider
      className={
        !toggle && className
          ? `${sliderClassName} ${className}`
          : sliderClassName
      }
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      ariaValueTextFormatterForHandle={valueFormatter}
      onChange={handleChange}
      onChangeComplete={handleChangeComplete}
    />
  );

  if (!toggle) {
    return slider;
  }

  return (
    <div className={className ? `${classes.root} ${className}` : classes.root}>
      <div className={classes.track}>{slider}</div>
      {toggle}
    </div>
  );
};

export * from './types';
export * from './styled';
