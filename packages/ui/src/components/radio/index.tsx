import React, { useCallback } from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import {
  getRadioCircleClassName,
  getRadioClassName,
  radioClasses,
} from './class-names';

export type RadioValueChangeEventHandler = (checked: boolean) => unknown;

export interface RadioProps extends React.ComponentProps<'input'> {
  className?: string;
  label?: string | boolean | React.ReactNode;
  skeleton?: boolean;
  onValueChange?: RadioValueChangeEventHandler;
  icon?: React.ReactNode;
}

// The input props reach the <input>, which was RadioInput: `as` from the
// `forwardedAs` of a styled() wrapper picked its element, `theme` never
// reached the DOM.
type RadioInputProps = React.ComponentProps<'input'> & {
  as?: React.ElementType;
  theme?: unknown;
};

export const Radio: React.FC<RadioProps> = ({
  className,
  label,
  skeleton = false,
  onValueChange,
  icon,
  ...props
}) => {
  const { onChange } = props;
  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>(
    (event) => {
      onChange?.(event);
      onValueChange?.(event.target.checked);
    },
    [onChange, onValueChange],
  );

  const { as: Input = 'input', ...inputProps }: RadioInputProps = props;
  delete inputProps.theme;
  const classNames = getRadioClassName(props.disabled ?? false);

  return (
    // The input is inside the label (a variable element: the `as` of a
    // styled() wrapper picks it), which the rule doesn't see.
    // eslint-disable-next-line jsx-a11y/label-has-associated-control
    <label className={className ? `${classNames} ${className}` : classNames}>
      {!skeleton && (
        <Input
          {...inputProps}
          className={radioClasses.input}
          type="radio"
          onChange={handleChange}
        />
      )}
      {!skeleton && (
        <>
          {icon || (
            <span className={getRadioCircleClassName(false)}>
              <span className={radioClasses.dot} />
            </span>
          )}
        </>
      )}
      {skeleton && <Skeleton className={getRadioCircleClassName(true)} />}
      {typeof label !== 'boolean' && label && (
        <Typography
          variant="body-m-medium"
          className={radioClasses.label}
        >
          {label}
        </Typography>
      )}
      {skeleton && label && (
        <Typography
          variant="body-m-medium"
          className={radioClasses.label}
        >
          <Skeleton />
        </Typography>
      )}
    </label>
  );
};
