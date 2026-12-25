// The CSS of Typography first: the size, the status and the progress value
// of a file are Typography elements whose color the module overrides at the
// same specificity. Its module, not the component: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { UploadedFileStatus } from './types';

export { classes as uploadedFileClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

/** The classes of a file, as UploadedFileStyled rendered them. */
export const getUploadedFileClassName = (
  primary: boolean,
  fullWidth = false,
): string =>
  join(
    classes.root,
    primary ? classes.primary : classes.secondary,
    fullWidth && classes['full-width'],
  );

/** As UploadedFileStatusChipText rendered them. */
export const getUploadedFileStatusChipTextClassName = (
  status: UploadedFileStatus | undefined,
): string =>
  join(
    classes['status-chip-text'],
    status === 'done' && classes['status-chip-text-done'],
    status === 'error' && classes['status-chip-text-error'],
  );

/** As UploadedFileProgressBar rendered them. */
export const getUploadedFileProgressBarClassName = (
  status: UploadedFileStatus,
  primary: boolean,
): string =>
  join(
    classes['progress-bar'],
    primary && classes['progress-bar-primary'],
    status === 'paused' && classes['progress-bar-paused'],
    status === 'error' && classes['progress-bar-error'],
  );

/** As UploadedFileProgressValue rendered them. */
export const getUploadedFileProgressValueClassName = (
  max: boolean,
  status: UploadedFileStatus | undefined,
): string =>
  join(
    classes['progress-value'],
    max && classes['progress-value-max'],
    status === 'error' && classes['progress-value-error'],
  );
