import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { part } from '@/ui/utils/part';
import { referralCardClasses } from './class-names';

/** The table of a card (its children): rows of a head cell and a cell. */
export const ReferralCardTable = part('div')({
  className: referralCardClasses.table,
});

export const ReferralCardTableRow = part('div')({
  className: referralCardClasses['table-row'],
});

export const ReferralCardTableCell = part(Typography)({
  variant: 'body-m-medium',
  className: referralCardClasses['table-cell'],
});

/** A ReferralCardTableCell with the label of a row. */
export const ReferralCardTableHeadCell = part(Typography)({
  variant: 'body-m-medium',
  className: `${referralCardClasses['table-cell']} ${referralCardClasses['table-head-cell']}`,
});

/** The `withdraw` button of a card: full width on a phone. */
export const ReferralCardWithdrawButton = part(Button)({
  className: referralCardClasses['withdraw-button'],
});
