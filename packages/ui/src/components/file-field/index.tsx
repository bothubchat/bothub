import React, { useCallback } from 'react';
import { Badge } from '@/ui/components/badge';
import { badgeClasses } from '@/ui/components/badge/class-names';
import { Button } from '@/ui/components/button';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { themeVar } from '@/ui/theme';
import { AttachIcon } from '@/ui/icons/attach';
import { CloseIcon } from '@/ui/icons/close';
import { TooltipConsumer } from '../tooltip/context';
import {
  AttachFileIcon,
  PdfIcon,
  TxtIcon,
  WordIcon,
  XlsIcon,
} from '@/ui/icons';
import { useControllableState } from '@/ui/utils';
import {
  fileFieldClasses as classes,
  getFileFieldBlockClassName,
  getFileFieldClassName,
} from './class-names';

export type FileFieldChangeEventHandler = (files: File[]) => unknown;

export interface FileFieldProps
  extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  label?: React.ReactNode;
  placeholder?: string;
  error?: string | boolean;
  files?: File[];
  disabled?: boolean;
  fullWidth?: boolean;
  fullNameFiles?: boolean;
  onChange?: FileFieldChangeEventHandler;
  icon?: React.ReactNode;
  multiple?: boolean;
  accept?: string;
  id?: string;
  open?: boolean;
}

/** The icon without an `icon` prop. */
const defaultIcon = (
  <AttachIcon
    size={16}
    fill={themeVar('colors.base.white')}
  />
);

export const FileField: React.FC<FileFieldProps> = ({
  label,
  files: initialFiles,
  placeholder,
  error,
  fullWidth = false,
  disabled = false,
  multiple = true,
  accept,
  fullNameFiles,
  onChange,
  id,
  open = true,
  icon = defaultIcon,
  className,
  ...props
}) => {
  const [files, setFiles] = useControllableState<File[]>({
    value: Array.isArray(initialFiles) ? initialFiles : undefined,
    defaultValue: [],
    onChange,
  });

  const handleInputChange = useCallback<
    React.ChangeEventHandler<HTMLInputElement>
  >(
    (event) => {
      const selectedFiles = [...(event.currentTarget.files ?? [])];

      if (multiple) {
        setFiles((files) => [
          ...new Map(
            [...files, ...selectedFiles].map((file) => [file.name, file]),
          ).values(),
        ]);
      } else {
        setFiles(selectedFiles.slice(0, 1));
      }
    },
    [setFiles, multiple],
  );

  const handleFileDelete = useCallback(
    (file: File, event: React.MouseEvent) => {
      event.preventDefault();

      setFiles((files) => files.filter(({ name }) => name !== file.name));
    },
    [setFiles],
  );

  // `as` changes the element; it isn't in the public props.
  const {
    as: Component = 'div',
    ...elementProps
  }: typeof props & { as?: React.ElementType } = props;
  const state = { error: !!error, disabled, open };
  const classNames = getFileFieldClassName({ ...state, fullWidth });

  return (
    <TooltipConsumer>
      {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
        <Component
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}
          {...elementProps}
          className={className ? `${classNames} ${className}` : classNames}
        >
          {typeof label === 'string' && open && (
            <Typography
              variant="input-sm"
              className={classes.label}
            >
              {label}
            </Typography>
          )}
          {typeof label !== 'string' && label}
          {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
          <label className={getFileFieldBlockClassName(state)}>
            {icon}
            {/* Always `multiple`: `multiple={false}` keeps only the first
                chosen file. */}
            <input
              id={id}
              className={classes.input}
              type="file"
              disabled={disabled}
              multiple
              accept={accept}
              value=""
              onChange={handleInputChange}
            />
            {placeholder && files.length === 0 && open && (
              <Typography
                variant="input-sm"
                className={classes.placeholder}
              >
                {placeholder}
              </Typography>
            )}
            {files.length > 0 && open && (
              <div className={classes.files}>
                {files.map((file) => {
                  let iconNode: React.ReactNode;

                  if (file.name.match(/\.txt$/i)) {
                    iconNode = <TxtIcon />;
                  } else if (file.name.match(/\.docx$/i)) {
                    iconNode = <WordIcon />;
                  } else if (file.name.match(/\.xlsx$/i)) {
                    iconNode = <XlsIcon />;
                  } else if (file.name.match(/\.pdf$/i)) {
                    iconNode = <PdfIcon />;
                  } else {
                    iconNode = <AttachFileIcon />;
                  }

                  return (
                    <Badge
                      key={file.name}
                      brick
                    >
                      <IconProvider size={12}>{iconNode}</IconProvider>
                      <Typography
                        variant="body-s-medium"
                        className={badgeClasses.text}
                      >
                        {!fullNameFiles && file.name.length > 18 && '...'}
                        {fullNameFiles ? file.name : file.name.slice(-18)}
                      </Typography>
                      <Button
                        variant="text"
                        iconSize={12}
                        disabled={disabled}
                        onClick={handleFileDelete.bind(null, file)}
                      >
                        <CloseIcon />
                      </Button>
                    </Badge>
                  );
                })}
              </div>
            )}
          </label>
          {error && (
            <Typography
              variant="input-md"
              className={classes['error-text']}
            >
              {error}
            </Typography>
          )}
        </Component>
      )}
    </TooltipConsumer>
  );
};

export * from './parts';
