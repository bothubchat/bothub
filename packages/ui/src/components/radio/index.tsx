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

  const classNames = getRadioClassName(props.disabled ?? false);

  return (
    // The input is inside the label, but not in a skeleton.
    // eslint-disable-next-line jsx-a11y/label-has-associated-control
    <label className={className ? `${classNames} ${className}` : classNames}>
      {!skeleton && (
        <input
          {...props}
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
