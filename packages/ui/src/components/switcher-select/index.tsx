import React, { useState, useRef, useEffect } from 'react';
import classes from './styles.module.scss';

interface SwitcherProps {
  options: [string, string];
  defaultOption?: 0 | 1;
  onChange?: (selectedIndex: 0 | 1) => void;
  className?: string;
}

interface SliderRect {
  left: number;
  width: number;
}

export const SwitcherSelect: React.FC<SwitcherProps> = ({
  options,
  defaultOption = 0,
  onChange,
  className,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<0 | 1>(defaultOption);
  const [slider, setSlider] = useState<SliderRect>({ left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const option0Ref = useRef<HTMLButtonElement>(null);
  const option1Ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const option = (selectedIndex === 0 ? option0Ref : option1Ref).current;
    if (!container || !option) {
      return;
    }

    const updateSliderPosition = () => {
      const containerRect = container.getBoundingClientRect();
      const optionRect = option.getBoundingClientRect();
      const left = optionRect.left - containerRect.left;
      const { width } = optionRect;

      setSlider((prev) =>
        prev.left === left && prev.width === width ? prev : { left, width },
      );
    };

    updateSliderPosition();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSliderPosition);
      return () => window.removeEventListener('resize', updateSliderPosition);
    }

    // The container is as wide as the options, so it resizes with them too
    const observer = new ResizeObserver(updateSliderPosition);
    observer.observe(container);
    return () => observer.disconnect();
  }, [selectedIndex]);

  const handleSelect = (index: 0 | 1) => {
    if (index === selectedIndex) {
      return;
    }

    setSelectedIndex(index);
    onChange?.(index);
  };

  return (
    <div
      ref={containerRef}
      className={className ? `${classes.root} ${className}` : classes.root}
      role="group"
    >
      <div
        className={classes.slider}
        aria-hidden
        style={{
          left: slider.left,
          width: slider.width,
        }}
      />
      <button
        ref={option0Ref}
        type="button"
        className={classes.option}
        aria-pressed={selectedIndex === 0}
        onClick={() => handleSelect(0)}
      >
        {options[0]}
      </button>
      <button
        ref={option1Ref}
        type="button"
        className={classes.option}
        aria-pressed={selectedIndex === 1}
        onClick={() => handleSelect(1)}
      >
        {options[1]}
      </button>
    </div>
  );
};
