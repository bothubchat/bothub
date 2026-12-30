import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { selectFieldClasses } from './class-names';

/** The label of a field: for a `label` node of SelectField. */
export const SelectFieldLabel = part(Typography)({
  variant: 'input-sm',
  className: selectFieldClasses.label,
});
