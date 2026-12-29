import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Skeleton } from '@/ui/components/skeleton';
import { UserTariff } from './types';
import {
  getUserTariffBadgeClassName,
  userTariffBadgeClasses,
} from './class-names';

// UserTariffBadge renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for compatibility;
// they add those classes and no rules of their own.

export interface UserTariffBadgeStyledProps {
  $skeleton: boolean;
  $tariff?: UserTariff;
}

/** @deprecated Use `UserTariffBadge`. */
export const UserTariffBadgeStyled = styled.div.attrs<UserTariffBadgeStyledProps>(
  ({ $skeleton, $tariff }) => ({
    className: getUserTariffBadgeClassName($skeleton, $tariff),
  }),
)``;

/** @deprecated Use `UserTariffBadge`. */
export const UserTariffBadgeText = styled(Typography).attrs({
  variant: 'body-m-medium',
  className: userTariffBadgeClasses.text,
})``;

/** @deprecated Use `UserTariffBadge` with `skeleton`. */
export const UserTariffBadgeSkeleton = styled(Skeleton).attrs({
  width: 60,
  height: 12,
  className: userTariffBadgeClasses.placeholder,
})``;
