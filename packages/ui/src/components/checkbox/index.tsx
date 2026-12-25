import React, { useCallback } from 'react';
import { useTooltip } from '@/ui/components/tooltip/context';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { CheckSmallIcon } from '@/ui/icons/check-small';
import {
  checkboxClasses,
  getCheckboxBlockStyle,
  getCheckboxClassName,
  getCheckboxInputClassName,
  getCheckboxSkeletonProps,
} from './class-names';

export type CheckboxValueChangeEventHandler = (checked: boolean) => unknown;

export interface CheckboxProps
  extends Omit<React.ComponentProps<'input'>, 'onPointerLeave'> {
  className?: string;
  displayFlex?: boolean;
  size?: number;
  label?: string | boolean | React.ReactNode;
  rowReverse?: boolean;
  skeleton?: boolean;
  fullWidth?: boolean;
  checkedIcon?: React.ReactNode;
  checkedColor?: string;
  dataTest?: string;
  preventScrollOnFocus?: boolean;
  onValueChange?: CheckboxValueChangeEventHandler;
  onPointerLeave?: React.PointerEventHandler<HTMLLabelElement>;
}

// The input props reach the <input>, which was CheckboxInput: `as` from the
// `forwardedAs` of a styled() wrapper picked its element, `theme` never
// reached the DOM.
type CheckboxInputProps = React.ComponentProps<'input'> & {
  as?: React.ElementType;
  theme?: unknown;
};

export const Checkbox: React.FC<CheckboxProps> = ({
  className,
  label,
  size = 20,
  displayFlex = false,
  skeleton = false,
  rowReverse,
  fullWidth = false,
  preventScrollOnFocus = false,
  checkedIcon,
  checkedColor,
  dataTest,
  onValueChange,
  onPointerLeave,
  ...props
}) => {
  const { handleTooltipMouseEnter, handleTooltipMouseLeave } = useTooltip();

  const { onChange } = props;
  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>(
    (event) => {
      onChange?.(event);
      onValueChange?.(event.target.checked);
    },
    [onChange, onValueChange],
  );

  const { as: Input = 'input', ...inputProps }: CheckboxInputProps = props;
  delete inputProps.theme;
  const classNames = getCheckboxClassName({
    displayFlex,
    disabled: props.disabled ?? false,
    fullWidth,
    rowReverse,
    preventScrollOnFocus,
  });

  return (
    // The input is inside the label (a variable element: the `as` of a
    // styled() wrapper picks it), which the rule doesn't see.
    // eslint-disable-next-line jsx-a11y/label-has-associated-control
    <label
      className={className ? `${classNames} ${className}` : classNames}
      onMouseEnter={handleTooltipMouseEnter}
      onMouseLeave={handleTooltipMouseLeave}
      onPointerLeave={onPointerLeave}
      data-test={dataTest}
    >
      {!skeleton && (
        <>
          <Input
            {...inputProps}
            className={getCheckboxInputClassName(preventScrollOnFocus)}
            type="checkbox"
            onChange={handleChange}
          />
          <span
            className={checkboxClasses.block}
            style={getCheckboxBlockStyle(checkedColor)}
          >
            {checkedIcon || (
              <CheckSmallIcon
                size={size}
                className={checkboxClasses.icon}
                // The icon class colors the path: no inline color.
                defaultColor={undefined}
              />
            )}
          </span>
        </>
      )}
      {skeleton && <Skeleton {...getCheckboxSkeletonProps(size)} />}
      {label && skeleton && (
        <Typography
          variant="input-sm"
          className={checkboxClasses.label}
        >
          <Skeleton width={200} />
        </Typography>
      )}
      {typeof label === 'string' && !skeleton && (
        <Typography
          variant="input-sm"
          className={checkboxClasses.label}
        >
          {label}
        </Typography>
      )}
      {typeof label !== 'string' && !skeleton && label}
    </label>
  );
};

export * from './styled';
