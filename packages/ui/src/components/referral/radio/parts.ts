import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { referralRadioClasses } from './class-names';

/** The table in a ReferralRadio (its children). */
export const ReferralRadioTable = part('div')({
  className: referralRadioClasses.table,
});

export const ReferralRadioTableRow = part('div')({
  className: referralRadioClasses['table-row'],
});

export const ReferralRadioTableCell = part(Typography)({
  variant: 'body-m-semibold',
  className: referralRadioClasses['table-cell'],
});

export const ReferralRadioTableHeadCell = part(Typography)({
  variant: 'body-m-regular',
  className: referralRadioClasses['table-head-cell'],
});

/** A ReferralRadioTableCell in the accent color. */
export const ReferralRadioTableSelectedCell = part(Typography)({
  variant: 'body-m-semibold',
  className: `${referralRadioClasses['table-cell']} ${referralRadioClasses['table-selected-cell']}`,
});

/** The column of ReferralRadio options. */
export const ReferralRadioGroup = part('div')({
  className: referralRadioClasses.group,
});
