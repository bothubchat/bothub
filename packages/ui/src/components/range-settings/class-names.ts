import classes from './styles.module.scss';

export { classes as rangeSettingsClasses };

/** The classes of the rc-slider element, as RangeSettingsSlider rendered it. */
export const getRangeSettingsSliderClassName = (disabled: boolean): string =>
  disabled ? `${classes.slider} ${classes.disabled}` : classes.slider;
