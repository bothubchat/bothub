import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Radio } from '@/ui/components/radio';
import {
  getReferralRadioClassName,
  getReferralRadioContentClassName,
  referralRadioClasses,
} from './class-names';

// ReferralRadio renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for compatibility:
// they add those classes and no rules of their own. The parts the apps put
// into and around a ReferralRadio (the table, the group) have the class as
// their component id, so `${ReferralRadioTableCell}` still selects them;
// called without a template literal, so that babel-plugin-styled-components
// doesn't replace the ids.

export interface ReferralRadioStyledProps {
  $checked: boolean;
  $skeleton: boolean;
}

/** @deprecated Use `ReferralRadio`. */
export const ReferralRadioStyled = styled.div.attrs<ReferralRadioStyledProps>(
  ({ $checked, $skeleton }) => ({
    className: getReferralRadioClassName($checked, $skeleton),
  }),
)``;

export interface ReferralRadioContentProps {
  $checked: boolean;
  $skeleton: boolean;
}

/** @deprecated Use `ReferralRadio`. */
export const ReferralRadioContent = styled.label.attrs<ReferralRadioContentProps>(
  ({ $checked, $skeleton }) => ({
    className: getReferralRadioContentClassName($checked, $skeleton),
  }),
)``;

/** @deprecated Use `ReferralRadio`. */
export const ReferralRadioHead = styled.div.attrs({
  className: referralRadioClasses.head,
})``;

/** @deprecated Use `ReferralRadio` with `name`. */
export const ReferralRadioName = styled(Typography).attrs({
  variant: 'body-m-semibold',
})``;

/** @deprecated Use `ReferralRadio`. */
export const ReferralRadioRadio = styled(Radio)``;

/** @deprecated Use `ReferralRadio`. */
export const ReferralRadioBody = styled.div.attrs({
  className: referralRadioClasses.body,
})``;

/** The table in a ReferralRadio (its children). */
export const ReferralRadioTable = styled.div
  .attrs({ className: referralRadioClasses.table })
  .withConfig({ componentId: referralRadioClasses.table })({});

export const ReferralRadioTableRow = styled.div
  .attrs({ className: referralRadioClasses['table-row'] })
  .withConfig({ componentId: referralRadioClasses['table-row'] })({});

export const ReferralRadioTableCell = styled(Typography)
  .attrs({
    variant: 'body-m-semibold',
    className: referralRadioClasses['table-cell'],
  })
  .withConfig({ componentId: referralRadioClasses['table-cell'] })({});

export const ReferralRadioTableHeadCell = styled(Typography)
  .attrs({
    variant: 'body-m-regular',
    className: referralRadioClasses['table-head-cell'],
  })
  .withConfig({ componentId: referralRadioClasses['table-head-cell'] })({});

/** A ReferralRadioTableCell in the accent color. */
export const ReferralRadioTableSelectedCell = styled(ReferralRadioTableCell)
  .attrs({ className: referralRadioClasses['table-selected-cell'] })
  .withConfig({ componentId: referralRadioClasses['table-selected-cell'] })({});

/** The column of ReferralRadio options. */
export const ReferralRadioGroup = styled.div
  .attrs({ className: referralRadioClasses.group })
  .withConfig({ componentId: referralRadioClasses.group })({});
