import React, { useCallback, useId, useState } from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography, TypographyProps } from '@/ui/components/typography';
import { FieldLabel } from '@/ui/components/field-label';
import {
  getTextAreaFieldBlockClassName,
  getTextAreaFieldClassName,
  textAreaFieldClasses as classes,
} from './class-names';

export interface TextAreaFieldBlockProps {
  focus: boolean;
  error: boolean;
  skeleton: boolean;
  disabled: boolean;
  textarea: {
    disabled: boolean;
    onFocus: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
    onBlur: (event: React.FocusEvent<HTMLTextAreaElement>) => void;
  } & Omit<React.ComponentProps<'textarea'>, 'contentEditable'>;
}

export interface TextAreaFieldProps extends React.ComponentProps<'textarea'> {
  className?: string;
  label?: string | boolean | React.ReactNode;
  fullWidth?: boolean;
  error?: string | boolean;
  disabled?: boolean;
  skeleton?: boolean;
  glow?: boolean;
  renderTextAreaBlock?: (props: TextAreaFieldBlockProps) => React.ReactNode;
}

// What a styled() wrapper passes on besides the field props, which go to
// the textarea: with `forwardedAs` it picks the textarea element as `as`,
// like it did when TextAreaField rendered a styled textarea. `theme` and
// `forwardedAs` never reached the DOM.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

/** The label of the field (FieldLabel renders it for a text label). */
const TextAreaFieldLabelElement: React.FC<TypographyProps> = (props) => (
  <Typography
    {...props}
    variant="input-sm"
    className={classes.label}
  />
);

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  className,
  label,
  fullWidth = false,
  error,
  disabled = false,
  skeleton = false,
  glow,
  onFocus,
  onBlur,
  renderTextAreaBlock,
  ...props
}) => {
  const [isFocus, setIsFocus] = useState(false);
  const labelId = useId();
  const errorId = useId();
  const hasLabel = typeof label === 'string' && !!label;
  const hasErrorText = typeof error === 'string' && !!error;

  const ariaProps = {
    'aria-labelledby':
      props['aria-labelledby'] ?? (hasLabel ? labelId : undefined),
    'aria-invalid': props['aria-invalid'] ?? Boolean(error),
    'aria-describedby':
      props['aria-describedby'] ?? (hasErrorText ? errorId : undefined),
  };

  const handleFocus = useCallback(
    (event: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocus(true);
      onFocus?.(event);
    },
    [onFocus],
  );
  const handleBlur = useCallback(
    (event: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocus(false);
      onBlur?.(event);
    },
    [onBlur],
  );

  const rootClassName = getTextAreaFieldClassName(fullWidth, disabled);
  const {
    as: TextArea = 'textarea',
    ...textareaProps
  }: typeof props & StyledComponentProps = props;
  delete textareaProps.forwardedAs;
  delete textareaProps.theme;

  return (
    <div
      className={className ? `${rootClassName} ${className}` : rootClassName}
    >
      <FieldLabel
        as={TextAreaFieldLabelElement}
        label={label}
        skeleton={skeleton}
        labelProps={{ id: labelId }}
      />
      {!skeleton &&
        (renderTextAreaBlock ? (
          renderTextAreaBlock({
            focus: isFocus,
            error: !!error,
            disabled,
            skeleton: false,
            textarea: {
              ...props,
              ...ariaProps,
              disabled,
              onFocus: handleFocus,
              onBlur: handleBlur,
            },
          })
        ) : (
          <div
            className={getTextAreaFieldBlockClassName({
              focus: isFocus,
              error: !!error,
              disabled,
              skeleton: false,
              glow,
            })}
          >
            <TextArea
              {...textareaProps}
              {...ariaProps}
              className={classes.textarea}
              disabled={disabled}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </div>
        ))}
      {skeleton && (
        <div
          className={getTextAreaFieldBlockClassName({
            focus: false,
            error: false,
            disabled: false,
            skeleton: true,
          })}
        >
          <Skeleton
            width={160}
            height={18}
            className={classes.skeleton}
          />
        </div>
      )}
      {error && (
        <Typography
          variant="input-sm"
          id={hasErrorText ? errorId : undefined}
          className={classes['error-text']}
        >
          {error}
        </Typography>
      )}
    </div>
  );
};

export * from './styled';
