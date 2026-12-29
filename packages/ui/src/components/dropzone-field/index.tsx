import React, { forwardRef, useCallback, useId, useState } from 'react';
import { Typography } from '@/ui/components/typography';
import { useControllableState } from '@/ui/utils';
// The CSS of Typography first: the right labels and the error text override
// its color at the same specificity. The module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export type DropzoneFieldChangeEventHandler = (files: File[]) => void;

export type DropzoneFieldProps = {
  leftLabel?: string | React.ReactNode;
  rightLabels?: string[] | React.ReactNode[];
  placeholder?: React.ReactNode;
  error?: string;
  files?: File[];
  disabled?: boolean;
  fullWidth?: boolean;
  onChange?: DropzoneFieldChangeEventHandler;
  multiple?: boolean;
  accept?: string;
  id?: string;
} & Omit<React.ComponentProps<'div'>, 'placeholder' | 'onChange'>;

const isFileAccepted = (file: File, accept?: string): boolean => {
  if (!accept) return true;

  const acceptTypes = accept.split(',').map((type) => type.trim());

  return acceptTypes.some((type) => {
    if (type.startsWith('.')) {
      return file.name.toLowerCase().endsWith(type.toLowerCase());
    }
    if (type.endsWith('/*')) {
      return file.type.startsWith(type.replace('/*', ''));
    }
    return file.type === type;
  });
};

export const DropzoneField = forwardRef<HTMLInputElement, DropzoneFieldProps>(
  (
    {
      leftLabel,
      rightLabels,
      placeholder,
      error,
      files: initialFiles,
      onChange,
      fullWidth = false,
      disabled = false,
      multiple = true,
      accept,
      id: initialId,
      className,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = initialId ?? generatedId;
    const errorId = `${id}-error`;
    const [isDragActive, setIsDragActive] = useState(false);

    const [, setFiles] = useControllableState<File[]>({
      value: Array.isArray(initialFiles) ? initialFiles : undefined,
      defaultValue: [],
      onChange,
    });

    const addFiles = useCallback(
      (newFiles: File[]) => {
        if (multiple) {
          setFiles((files) => [
            ...new Map(
              [...newFiles, ...files].map((file) => [file.name, file]),
            ).values(),
          ]);
        } else {
          setFiles(newFiles.slice(0, 1));
        }
      },
      [setFiles, multiple],
    );

    const handleInputChange = useCallback<
      React.ChangeEventHandler<HTMLInputElement>
    >(
      (event) => {
        addFiles([...(event.currentTarget.files ?? [])]);
        // Reset the input, so the same file can be chosen again
        event.currentTarget.value = '';
      },
      [addFiles],
    );

    const handleDrop = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragActive(false);

        if (disabled) {
          return;
        }

        addFiles(
          [...(e.dataTransfer.files ?? [])].filter((file) =>
            isFileAccepted(file, accept),
          ),
        );
      },
      [addFiles, accept, disabled],
    );

    const handleDragOver = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault();

        if (disabled) {
          e.dataTransfer.dropEffect = 'none';
          return;
        }

        setIsDragActive(true);
      },
      [disabled],
    );

    const handleDragLeave = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
    }, []);

    // A styled() wrapper with `forwardedAs` picks the root element, as it
    // did when DropzoneField rendered a styled component; `theme` and
    // `forwardedAs` don't reach the DOM.
    const {
      as: Component = 'div',
      ...elementProps
    }: typeof props & {
      as?: React.ElementType;
      forwardedAs?: unknown;
      theme?: unknown;
    } = props;
    delete elementProps.forwardedAs;
    delete elementProps.theme;
    const classNames = fullWidth
      ? `${classes.root} ${classes['full-width']}`
      : classes.root;

    return (
      <Component
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        data-dragged={isDragActive}
        {...elementProps}
        className={className ? `${classNames} ${className}` : classNames}
      >
        <div className={classes.labels}>
          {!!leftLabel && typeof leftLabel === 'string' ? (
            <Typography variant="body-m-regular">{leftLabel}</Typography>
          ) : (
            leftLabel
          )}
          {!!rightLabels && (
            <div className={classes['right-labels']}>
              {rightLabels.map((label, i) => (
                <React.Fragment key={i}>
                  {typeof label === 'string' ? (
                    <Typography
                      variant="body-xs-medium"
                      className={classes['right-label']}
                    >
                      {label}
                    </Typography>
                  ) : (
                    label
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        <input
          className={classes.input}
          id={id}
          type="file"
          multiple={multiple}
          accept={accept}
          onChange={handleInputChange}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? errorId : undefined}
          ref={ref}
        />

        {!!placeholder && (
          <div className={classes.placeholder}>{placeholder}</div>
        )}

        {!!error && (
          <Typography
            variant="input-md"
            id={errorId}
            className={classes['error-text']}
          >
            {error}
          </Typography>
        )}
      </Component>
    );
  },
);
