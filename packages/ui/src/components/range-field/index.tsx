import React from 'react';
import Slider from 'rc-slider';
import { Tooltip, TooltipConsumer, useTooltip } from '@/ui/components/tooltip';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography, TypographyProps } from '@/ui/components/typography';
import { RangeFieldValue } from './types';
import { useControllableState } from '@/ui/utils';
import { FieldLabel } from '@/ui/components/field-label';
import {
  getRangeFieldClassName,
  getRangeFieldRangeClassName,
  getRangeFieldThumbClassName,
  rangeFieldClasses as classes,
} from './class-names';

export interface RangeFieldProps {
  className?: string;
  label?: string | boolean | React.ReactNode;
  error?: string;
  min?: number;
  max?: number;
  step?: number;
  value?: RangeFieldValue;
  fullWidth?: boolean;
  disabled?: boolean;
  skeleton?: boolean;
  formatValue?: (value: RangeFieldValue) => React.ReactNode;
  onChange?: (value: RangeFieldValue) => unknown;
  onPointerLeave?: React.PointerEventHandler<HTMLDivElement>;
}

// What a styled() wrapper passes on besides `className`, which goes to the
// slider: with `forwardedAs` it picks the slider element as `as`, like it
// did when RangeField rendered a styled slider. `theme` and `forwardedAs`
// never reached it.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

/** The label of the field (FieldLabel renders it for a text label). */
const RangeFieldLabelElement: React.FC<TypographyProps> = (props) => (
  <Typography
    {...props}
    variant="input-sm"
    className={classes.label}
  />
);

// rc-slider's handle props (`index`, `prefixCls`, `value`, …) reach the
// thumb element, as they did through the former styled span.
type ThumbProps = React.HTMLAttributes<HTMLSpanElement>;

export const RangeField: React.FC<RangeFieldProps> = ({
  label,
  error,
  min,
  max,
  step,
  value: initialValue,
  fullWidth = false,
  disabled = false,
  skeleton = false,
  onChange,
  formatValue: preview,
  onPointerLeave,
  className,
  ...props
}) => {
  const { handleTooltipMouseEnter, handleTooltipMouseLeave } = useTooltip();

  const [value, setValue] = useControllableState<RangeFieldValue>({
    value:
      typeof initialValue === 'number' || Array.isArray(initialValue)
        ? initialValue
        : undefined,
    defaultValue: [0],
    onChange,
  });

  const {
    as: SliderComponent = Slider,
    ...sliderProps
  }: typeof props & StyledComponentProps = props;
  delete sliderProps.forwardedAs;
  delete sliderProps.theme;
  const rangeClassName = getRangeFieldRangeClassName(disabled);

  return (
    <div
      className={getRangeFieldClassName(fullWidth, disabled)}
      onPointerLeave={onPointerLeave}
    >
      <FieldLabel
        as={RangeFieldLabelElement}
        label={label}
        skeleton={skeleton}
        labelProps={{
          onPointerEnter: handleTooltipMouseEnter,
          onPointerLeave: handleTooltipMouseLeave,
        }}
      />
      {preview && (
        <div className={classes['formatted-value']}>{preview(value)}</div>
      )}
      {!skeleton && (
        <Tooltip
          label={String(value)}
          disabled={disabled}
        >
          <TooltipConsumer>
            {({
              handleTooltipMouseEnter,
              handleTooltipMouseLeave,
              handleTooltipPointerMove,
            }) => (
              <SliderComponent
                {...sliderProps}
                className={
                  className ? `${rangeClassName} ${className}` : rangeClassName
                }
                min={min}
                max={max}
                step={step}
                value={value}
                disabled={disabled}
                classNames={{
                  track: 'custom-track',
                }}
                handleRender={(
                  node: React.ReactElement,
                  handleProps: object,
                ) => (
                  <span
                    {...(handleProps as ThumbProps)}
                    key={node.key}
                    className={getRangeFieldThumbClassName(disabled)}
                    onPointerMove={handleTooltipPointerMove}
                    onPointerEnter={handleTooltipMouseEnter}
                    onPointerLeave={handleTooltipMouseLeave}
                  >
                    {node}
                  </span>
                )}
                onChange={setValue}
              />
            )}
          </TooltipConsumer>
        </Tooltip>
      )}
      {skeleton && <Skeleton className={classes.skeleton} />}
      {error && (
        <Typography
          variant="input-sm"
          className={classes['error-text']}
        >
          {error}
        </Typography>
      )}
    </div>
  );
};

export * from './types';
export * from './styled';
