import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { checkboxClasses } from './class-names';

/** The label of a checkbox, for a `label` that isn't a plain string. */
export const CheckboxLabel = part(Typography)({
  variant: 'input-sm',
  className: checkboxClasses.label,
});
