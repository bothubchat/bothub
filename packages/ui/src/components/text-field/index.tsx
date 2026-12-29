import React, { useCallback, useId, useMemo, useRef, useState } from 'react';
import { IconProvider, IconProviderProps } from '@/ui/components/icon';
import { Button } from '@/ui/components/button';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography, TypographyProps } from '@/ui/components/typography';
import { useTheme } from '@/ui/theme';
import { SearchCircleIcon } from '@/ui/icons/search-circle';
import { CloseIcon } from '@/ui/icons/close';
import { EyeIcon } from '@/ui/icons/eye';
import { FieldLabel } from '@/ui/components/field-label';
import { TextFieldType, Variant } from './types';
import {
  getTextFieldBlockClassName,
  getTextFieldClassName,
  getTextFieldInputClassName,
  textFieldClasses as classes,
} from './class-names';

export type TextFieldValueChangeEventHandler = (value: string) => unknown;

export interface TextFieldProps
  extends Omit<
    React.ComponentPropsWithRef<'div'>,
    | 'onChange'
    | 'onFocus'
    | 'onBlur'
    | 'onMouseEnter'
    | 'onMouseLeave'
    | 'autoFocus'
  > {
  label?: string | boolean | React.ReactNode;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  error?: string | boolean;
  fullWidth?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  name?: string;
  type?: TextFieldType;
  disabled?: boolean;
  skeleton?: boolean;
  readonly?: boolean;
  variant?: Variant;
  autoFocus?: boolean;
  autoComplete?: React.ComponentProps<'input'>['autoComplete'];
  inputStyles?: React.CSSProperties;
  clearable?: boolean;
  bigClearButton?: boolean;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLInputElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLInputElement>;
  onValueChange?: TextFieldValueChangeEventHandler;
  onClearButtonClick?: () => void;
  'aria-label'?: string;
  clearAriaLabel?: string;
  showPasswordAriaLabel?: string;
  hidePasswordAriaLabel?: string;
}

// What a styled() wrapper passes on besides the field props: with
// `forwardedAs` it picks the root element as `as`, like it did when
// TextField rendered a styled component. `theme` and `forwardedAs` never
// reached the DOM.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

/** The label of the field (FieldLabel renders it for a text label). */
const TextFieldLabelElement: React.FC<TypographyProps> = (props) => (
  <Typography
    {...props}
    variant="input-sm"
    className={classes.label}
  />
);

export const TextField: React.FC<TextFieldProps> = ({
  label,
  placeholder,
  value,
  defaultValue,
  error,
  name,
  type,
  fullWidth = false,
  disabled = false,
  startIcon,
  endIcon,
  skeleton = false,
  onChange,
  onFocus,
  onBlur,
  onMouseEnter,
  onMouseLeave,
  onValueChange,
  onClearButtonClick,
  readonly = false,
  variant = 'primary',
  autoFocus,
  autoComplete,
  inputStyles,
  clearable = false,
  bigClearButton = false,
  'aria-label': ariaLabel,
  clearAriaLabel,
  showPasswordAriaLabel,
  hidePasswordAriaLabel,
  className,
  ...props
}) => {
  const theme = useTheme();

  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const labelId = useId();
  const errorId = useId();

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = useCallback<React.ChangeEventHandler<HTMLInputElement>>(
    (event) => {
      onChange?.(event);
      onValueChange?.(event.target.value);
    },
    [onChange, onValueChange],
  );

  const handleClear = useCallback(() => {
    const inputEl: HTMLInputElement | null = inputRef.current;

    if (inputEl === null) return;

    // Set the value through the native setter and dispatch an input event,
    // so React calls onChange like after typing: controlled fields and
    // form libraries see the cleared value
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    setValue?.call(inputEl, '');
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
    onClearButtonClick?.();
  }, [onClearButtonClick]);

  const handlePasswordToggle = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const iconProps: IconProviderProps = {
    size: 16,
    ...(disabled && {
      fill: theme.colors.grayScale.gray1,
    }),
    ...(!disabled && {
      fill: theme.tokens.accentContrast,
    }),
  };
  const inputType = useMemo(() => {
    if (type === 'password') return showPassword ? 'text' : 'password';
    if (type === 'color') return 'text';
    return type;
  }, [type, showPassword]);

  const {
    as: Component = 'div',
    ...elementProps
  }: typeof props & StyledComponentProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const classNames = getTextFieldClassName(fullWidth, disabled);

  return (
    <Component
      {...elementProps}
      className={className ? `${classNames} ${className}` : classNames}
    >
      <FieldLabel
        as={TextFieldLabelElement}
        label={label}
        skeleton={skeleton}
        labelProps={{ id: labelId }}
      />
      {!skeleton && (
        // The same elements as the former styled parts: the block is a label
        // around the input, the swatch a label around the color input.
        // eslint-disable-next-line jsx-a11y/label-has-associated-control
        <label
          className={getTextFieldBlockClassName({
            variant,
            error: !!error,
            disabled,
            skeleton: false,
          })}
          style={inputStyles}
        >
          {(type === 'search' || startIcon) && (
            <IconProvider {...iconProps}>
              {startIcon}
              {type === 'search' && <SearchCircleIcon />}
            </IconProvider>
          )}
          {type === 'color' &&
            typeof CSS === 'object' &&
            typeof CSS.supports === 'function' &&
            CSS.supports('background', value ?? '#000') && (
              // eslint-disable-next-line jsx-a11y/label-has-associated-control
              <label className={classes.color}>
                <input
                  type="color"
                  className={classes['color-input']}
                  value={value ?? '#000'}
                  onChange={handleChange}
                />
                <span
                  className={classes['color-preview']}
                  style={{ background: value ?? '#000' }}
                />
              </label>
            )}
          <input
            ref={inputRef}
            id={inputId}
            className={getTextFieldInputClassName(variant)}
            value={value}
            type={inputType}
            name={name}
            readOnly={readonly}
            defaultValue={defaultValue}
            placeholder={placeholder}
            disabled={disabled}
            onChange={handleChange}
            onFocus={onFocus}
            onBlur={onBlur}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            // The caller's own choice, passed on as before.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus={autoFocus}
            autoComplete={autoComplete}
            aria-labelledby={typeof label === 'string' ? labelId : undefined}
            aria-label={typeof label === 'string' ? undefined : ariaLabel}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
          />
          {!!value && type === 'password' && (
            <button
              className={classes['showpass-button']}
              onClick={handlePasswordToggle}
              type="button"
              data-test="show-password"
              aria-label={
                showPassword ? hidePasswordAriaLabel : showPasswordAriaLabel
              }
              aria-pressed={showPassword}
            >
              <EyeIcon
                fill={theme.colors.grayScale.gray1}
                size={16}
              />
            </button>
          )}
          {(clearable || type === 'search') && value && (
            <Button
              variant="text"
              iconSize={bigClearButton ? 16 : 12}
              className={classes['clear-button']}
              onClick={handleClear}
              aria-label={clearAriaLabel}
            >
              <CloseIcon />
            </Button>
          )}
          {type !== 'search' && endIcon && (
            <IconProvider {...iconProps}>{endIcon}</IconProvider>
          )}
        </label>
      )}
      {skeleton && (
        // eslint-disable-next-line jsx-a11y/label-has-associated-control
        <label
          className={getTextFieldBlockClassName({
            variant,
            error: false,
            disabled: false,
            skeleton: true,
          })}
        >
          <Skeleton className={classes.skeleton} />
        </label>
      )}
      {error && (
        <Typography
          variant="input-sm"
          id={errorId}
          className={classes['error-text']}
        >
          {error}
        </Typography>
      )}
    </Component>
  );
};

export * from './types';
export * from './styled';
