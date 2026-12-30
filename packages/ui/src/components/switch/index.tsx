import React, { useId } from 'react';
import { useControllableState } from '@/ui/utils';
import classes from './styles.module.scss';

type BaseSwitchProps = {
  id?: string;
  name?: string;
  onChange?: (value: boolean) => void;
  value?: boolean;
  label?: string;
  className?: string;
};

export type SwitchProps = BaseSwitchProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof BaseSwitchProps>;

export const Switch = ({
  id,
  name,
  onChange,
  value: initialValue,
  label,
  className,
  checked,
  defaultChecked,
  ...props
}: SwitchProps) => {
  const localId = useId();
  const elId = id || localId;
  // The input is always controlled, so it doesn't switch from uncontrolled
  // to controlled when the parent starts passing a value
  const [value, setValue] = useControllableState<boolean>({
    value: initialValue ?? checked,
    defaultValue: defaultChecked ?? false,
    onChange,
  });

  return (
    <div className={className ? `${classes.root} ${className}` : classes.root}>
      <input
        type="checkbox"
        id={elId}
        name={name}
        checked={value}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
          setValue(event.target.checked)
        }
        {...props}
        className={classes.input}
      />
      {/* The toggle: it draws the input and has no text, the text label
          (or the props of the input) names it. */}
      {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label
        className={classes.toggle}
        htmlFor={elId}
      />
      {label && (
        <label
          className={classes.label}
          htmlFor={elId}
        >
          {label}
        </label>
      )}
    </div>
  );
};
