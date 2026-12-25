import { forwardRef } from 'react';
import {
  CloseIcon,
  LoaderCircularGradientIcon,
  PauseIcon,
  PlayIcon,
  Restore2Icon,
} from '@/ui/icons';
import { Button } from '@/ui/components/button';
import { Typography } from '@/ui/components/typography';
import { Progress } from '@/ui/components/progress';
import { FileSize } from '@/ui/components/file-size';
import { FileIcon } from '@/ui/components/file-icon';
import { UploadedFileStatus } from './types';
import { useTheme } from '@/ui/theme';
import {
  getUploadedFileClassName,
  getUploadedFileProgressBarClassName,
  getUploadedFileProgressValueClassName,
  getUploadedFileStatusChipTextClassName,
  uploadedFileClasses as classes,
} from './class-names';

export type Primary = { variant?: 'primary'; sizeInBytes: number };

export type Secondary = { variant: 'secondary'; loading?: boolean };

export type UploadedFileProps = {
  filename: string;
  progress: number;
  status?: UploadedFileStatus;
  doneLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
  className?: string;
  onDelete?: { disabled?: boolean; action: () => void } | (() => void);
  bottomContent?: React.ReactNode;
  fullWidth?: boolean;
  onPause?: () => void;
  onResume?: () => void;
  onRetry?: () => void;
  waitUpload?: boolean;
} & (Primary | Secondary);

/**
 * A file being uploaded: its name, size, status and progress, with pause,
 * resume, retry and delete buttons. Styled with an SCSS module.
 */
export const UploadedFile = forwardRef<HTMLDivElement, UploadedFileProps>(
  (
    {
      filename,
      progress,
      status = 'done',
      doneLabel,
      errorLabel,
      className,
      onDelete,
      bottomContent,
      fullWidth,
      onPause,
      onResume,
      onRetry,
      waitUpload,
      ...props
    },
    ref,
  ) => {
    const theme = useTheme();
    const isSecondary = props.variant === 'secondary';
    const isPrimary = !isSecondary;
    const rootClassName = getUploadedFileClassName(isPrimary, fullWidth);

    return (
      <div
        ref={ref}
        className={className ? `${rootClassName} ${className}` : rootClassName}
      >
        <div className={classes.header}>
          {isPrimary ? (
            <>
              <div className={classes.icon}>
                <FileIcon
                  filename={filename}
                  size={18}
                />
              </div>

              <div className={classes.info}>
                <Typography variant="body-s-medium">{filename}</Typography>
                <Typography
                  variant="body-xs-medium"
                  className={classes.size}
                >
                  <FileSize sizeInBytes={props.sizeInBytes} />
                </Typography>
              </div>
            </>
          ) : (
            <Typography variant="body-m-medium">{filename}</Typography>
          )}

          <div className={classes.actions}>
            {waitUpload && (
              <LoaderCircularGradientIcon
                size={18}
                fill={theme.colors.grayScale.gray1}
              />
            )}
            {onPause && (
              <>
                {status === 'in-progress' && (
                  <Button
                    variant="text"
                    startIcon={<PauseIcon />}
                    onClick={() => onPause()}
                  />
                )}
              </>
            )}
            {onResume && (
              <>
                {status === 'paused' && (
                  <Button
                    variant="text"
                    startIcon={<PlayIcon />}
                    onClick={() => onResume()}
                  />
                )}
              </>
            )}
            {status === 'done' && (
              <>
                {typeof doneLabel === 'string' ? (
                  <div className={classes['status-chip']}>
                    <Typography
                      variant="body-s-medium"
                      className={getUploadedFileStatusChipTextClassName(status)}
                    >
                      {doneLabel}
                    </Typography>
                  </div>
                ) : (
                  doneLabel
                )}
              </>
            )}
            {status === 'error' && (
              <>
                {typeof errorLabel === 'string' ? (
                  <div className={classes['status-chip']}>
                    <Typography
                      variant="body-s-medium"
                      className={getUploadedFileStatusChipTextClassName(status)}
                    >
                      {errorLabel}
                    </Typography>
                  </div>
                ) : (
                  errorLabel
                )}
                {onRetry && (
                  <Button
                    variant="text"
                    startIcon={<Restore2Icon />}
                    onClick={() => onRetry()}
                  />
                )}
              </>
            )}
            {onDelete && (
              <Button
                className={classes['delete-button']}
                variant="text"
                startIcon={<CloseIcon className={classes['close-icon']} />}
                onClick={'action' in onDelete ? onDelete.action : onDelete}
                disabled={
                  'disabled' in onDelete ? onDelete.disabled : undefined
                }
              />
            )}
          </div>
        </div>

        <div className={classes.footer}>
          <Progress
            className={getUploadedFileProgressBarClassName(status, isPrimary)}
            fullWidth
            value={progress}
            min={0}
            max={100}
          />
          {isSecondary && props.loading ? (
            <LoaderCircularGradientIcon
              className={
                theme.mode === 'light'
                  ? classes['loader-icon-light']
                  : undefined
              }
            />
          ) : (
            <Typography
              variant="body-s-medium"
              className={getUploadedFileProgressValueClassName(
                progress === 100,
                status,
              )}
            >
              {progress}%
            </Typography>
          )}
        </div>

        {bottomContent}
      </div>
    );
  },
);

export * from './types';
export * from './styled';
