import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { UploadedFileStatus } from './types';
import {
  getUploadedFileStatusChipTextClassName,
  uploadedFileClasses,
} from './class-names';

// The status chip, for a `doneLabel` of an app's own.

export const UploadedFileStatusChip = part('div')({
  className: uploadedFileClasses['status-chip'],
});

export const UploadedFileStatusChipText = part(Typography)<{
  $status: UploadedFileStatus;
}>(({ $status }) => ({
  variant: 'body-s-medium',
  className: getUploadedFileStatusChipTextClassName($status),
}));
