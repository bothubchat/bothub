import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { textFieldClasses } from './class-names';

/** The label of a field: for a `label` node of TextField. */
export const TextFieldLabel = part(Typography)({
  variant: 'input-sm',
  className: textFieldClasses.label,
});

/** The error text of a field, as TextField shows its `error`. */
export const TextFieldErrorText = part(Typography)({
  variant: 'input-sm',
  className: textFieldClasses['error-text'],
});
