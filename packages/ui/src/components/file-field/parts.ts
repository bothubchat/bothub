import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { fileFieldClasses as classes } from './class-names';

/** The label of a file field, for a `label` that isn't a plain string. */
export const FileFieldLabel = part(Typography)({
  variant: 'input-sm',
  className: classes.label,
});
