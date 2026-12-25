import { PropsWithChildren } from 'react';
import { ArrowDownIcon } from '@/ui/icons';
import { Scrollbar } from '../scrollbar';
import { UseSliderProps, useSlider } from './useSlider';
import { ArrowsSize } from './types';
import {
  getSliderArrowClassName,
  getSliderStyle,
  getSliderWrapperClassName,
  sliderClasses as classes,
} from './class-names';

type SliderProps = {
  arrowsSize?: ArrowsSize;
  gap?: number;
} & UseSliderProps &
  PropsWithChildren;

/**
 * A row that scrolls horizontally, with arrows at the sides that have more
 * to scroll to. Styled with an SCSS module.
 */
export const Slider = ({
  arrowsSize = 'md',
  gap = 10,
  children,
  options,
}: SliderProps) => {
  const {
    isLeftDisabled,
    isRightDisabled,
    onScrollLeft,
    onScrollRight,
    scrollbarRef,
  } = useSlider({ options });

  return (
    <div
      className={classes.root}
      style={getSliderStyle(gap)}
    >
      <div
        className={getSliderArrowClassName({
          left: true,
          arrowsSize,
          hidden: isLeftDisabled,
        })}
        data-test="slider-left-arrow"
      >
        <button
          className={classes['icon-container']}
          type="button"
          disabled={isLeftDisabled}
          onClick={onScrollLeft}
        >
          <ArrowDownIcon />
        </button>
      </div>

      <Scrollbar
        ref={scrollbarRef}
        className={getSliderWrapperClassName(gap)}
      >
        {children}
      </Scrollbar>

      <div
        className={getSliderArrowClassName({
          left: false,
          arrowsSize,
          hidden: isRightDisabled,
        })}
        data-test="slider-right-arrow"
      >
        <button
          className={classes['icon-container']}
          type="button"
          disabled={isRightDisabled}
          onClick={onScrollRight}
        >
          <ArrowDownIcon />
        </button>
      </div>
    </div>
  );
};

export * from './useSlider';
