import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Progress } from '@/ui/components/progress';
import { Button } from '@/ui/components/button';
import { referralCardClasses } from './class-names';

// ReferralCard renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for compatibility:
// they add those classes and no rules of their own. The parts the apps put
// into a card (the table, the withdraw button) have the class as their
// component id, so `${ReferralCardTableCell}` still selects them; called
// without a template literal, so that babel-plugin-styled-components doesn't
// replace the ids.

/** @deprecated Use `ReferralCard`. */
export const ReferralCardStyled = styled.div.attrs({
  className: referralCardClasses.root,
})``;

/** @deprecated Use `ReferralCard`. */
export const ReferralCardContent = styled.div.attrs({
  className: referralCardClasses.content,
})``;

/** @deprecated Use `ReferralCard`. */
export const ReferralCardTop = styled.div.attrs({
  className: referralCardClasses.top,
})``;

/** @deprecated Use `ReferralCard`. */
export const ReferralCardMain = styled.div.attrs({
  className: referralCardClasses.main,
})``;

/** @deprecated Use `ReferralCard` with `aiName`. */
export const ReferralCardAI = styled.div.attrs({
  className: referralCardClasses.ai,
})``;

/** @deprecated Use `ReferralCard` with `aiName`. */
export const ReferralCardAIName = styled(Typography).attrs({
  variant: 'body-xl-semibold',
  className: referralCardClasses['ai-name'],
})``;

/** @deprecated Use `ReferralCard`. */
export const ReferralCardInfo = styled.div.attrs({
  className: referralCardClasses.info,
})``;

/** @deprecated Use `ReferralCard`. */
export const ReferralCardName = styled(Typography).attrs({
  variant: 'body-m-medium',
})``;

/** @deprecated Use `ReferralCard` with `capsReward`. */
export const ReferralRewardName = styled(Typography).attrs({
  variant: 'body-s-regular',
  className: referralCardClasses['reward-name'],
})``;

/** @deprecated Use `ReferralCard` with `price` or `capsReward`. */
export const ReferralCardPrice = styled.div.attrs({
  className: referralCardClasses.price,
})``;

/** @deprecated Use `ReferralCard` with `price` or `capsReward`. */
export const ReferralCardPriceProgress = styled(Progress).attrs({
  fullWidth: true,
})``;

/** @deprecated Use `ReferralCard` with `price` or `capsReward`. */
export const ReferralCardPriceRange = styled.div.attrs({
  className: referralCardClasses['price-range'],
})``;

/** @deprecated Use `ReferralCard` with `price` or `capsReward`. */
export const ReferralCardPriceRangeText = styled(Typography).attrs({
  variant: 'body-m-regular',
  className: referralCardClasses['price-range-text'],
})``;

/** The table of a card (its children): rows of a head cell and a cell. */
export const ReferralCardTable = styled.div
  .attrs({ className: referralCardClasses.table })
  .withConfig({ componentId: referralCardClasses.table })({});

export const ReferralCardTableRow = styled.div
  .attrs({ className: referralCardClasses['table-row'] })
  .withConfig({ componentId: referralCardClasses['table-row'] })({});

export const ReferralCardTableCell = styled(Typography)
  .attrs({
    variant: 'body-m-medium',
    className: referralCardClasses['table-cell'],
  })
  .withConfig({ componentId: referralCardClasses['table-cell'] })({});

/** A ReferralCardTableCell with the label of a row. */
export const ReferralCardTableHeadCell = styled(ReferralCardTableCell)
  .attrs({ className: referralCardClasses['table-head-cell'] })
  .withConfig({ componentId: referralCardClasses['table-head-cell'] })({});

/** @deprecated Use `ReferralCard`. */
export const ReferralCardBottom = styled.div.attrs({
  className: referralCardClasses.bottom,
})``;

/** The `withdraw` button of a card: full width on a phone. */
export const ReferralCardWithdrawButton = styled(Button)
  .attrs({ className: referralCardClasses['withdraw-button'] })
  .withConfig({ componentId: referralCardClasses['withdraw-button'] })({});

/** @deprecated Use `ReferralCard` with `dateCreated`. */
export const ReferralCardDateCreated = styled(Typography).attrs({
  variant: 'body-m-medium',
  className: referralCardClasses['date-created'],
})``;
