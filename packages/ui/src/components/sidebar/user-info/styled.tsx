import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { LogoutIcon } from '@/ui/icons/logout';
import { Skeleton } from '@/ui/components/skeleton';
import { getTariffBadgeTextClassName, sidebarUserClasses } from './class-names';

// SidebarUser renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept because the package
// exports them: they add those classes and no rules of their own, and their
// component id is the class of the part, so `${SidebarUserName}` in a styled
// component selects it. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the ids.

/** @deprecated Use `SidebarUserSkeleton`. */
export const SidebarAvatarSkeleton = styled(Skeleton)
  .attrs({
    variant: 'circular',
    width: 40,
    height: 40,
    className: sidebarUserClasses['avatar-skeleton'],
  })
  .withConfig({ componentId: sidebarUserClasses['avatar-skeleton'] })({});

export interface SidebarUserInfoStyledProps {
  $open: boolean;
}

/** @deprecated Use `SidebarUser`. */
export const SidebarUserStyled = styled.div
  .attrs({ className: sidebarUserClasses.root })
  .withConfig({ componentId: sidebarUserClasses.root })({});

/** @deprecated Use `SidebarUser`. */
export const SidebarUserBox = styled.div
  .attrs({ className: sidebarUserClasses.box })
  .withConfig({ componentId: sidebarUserClasses.box })({});

/** @deprecated Use `SidebarUser`. */
export const SidebarUserInfo = styled.div
  .attrs({ className: sidebarUserClasses.info })
  .withConfig({ componentId: sidebarUserClasses.info })({});

/** @deprecated Use `SidebarUser`. */
export const SidebarUserBoxAvatar = styled.div
  .attrs({ className: sidebarUserClasses['box-avatar'] })
  .withConfig({ componentId: sidebarUserClasses['box-avatar'] })({});

/** @deprecated Use `SidebarUser`. */
export const SidebarUserAvatarBox = styled.div
  .attrs({ className: sidebarUserClasses['avatar-box'] })
  .withConfig({ componentId: sidebarUserClasses['avatar-box'] })({});

/** @deprecated Use `SidebarUser`. */
export const SidebarUserTextBox = styled.div
  .attrs({ className: sidebarUserClasses['text-box'] })
  .withConfig({ componentId: sidebarUserClasses['text-box'] })({});

/** @deprecated Use `SidebarUser`. */
export const SidebarUserName = styled(Typography)
  .attrs({
    variant: 'body-m-semibold',
    className: sidebarUserClasses.name,
  })
  .withConfig({ componentId: sidebarUserClasses.name })({});

/** @deprecated Use `SidebarUser`. */
export const SidebarUserCaps = styled(Typography)
  .attrs({
    variant: 'body-m-medium',
    className: sidebarUserClasses.caps,
  })
  .withConfig({ componentId: sidebarUserClasses.caps })({});

/** The tariff of the user, a label. */
export const SidebarUserInfoTariff = styled(Typography)
  .attrs({
    variant: 'body-m-medium',
    component: 'span',
    className: sidebarUserClasses.tariff,
  })
  .withConfig({ componentId: sidebarUserClasses.tariff })({});

/**
 * The `updateTariff` of a SidebarUser: a button with a
 * SidebarUserInfoUpdateTariffBadge and a
 * SidebarUserInfoUpdateTariffButtonText.
 */
export const SidebarUserInfoUpdateTariffButton = styled.button
  .attrs({ className: sidebarUserClasses['update-tariff-button'] })
  .withConfig({ componentId: sidebarUserClasses['update-tariff-button'] })({});

export const SidebarUserInfoUpdateTariffButtonText = styled(Typography)
  .attrs({
    variant: 'body-m-medium',
    className: sidebarUserClasses['update-tariff-button-text'],
  })
  .withConfig({
    componentId: sidebarUserClasses['update-tariff-button-text'],
  })({});

export const SidebarUserInfoUpdateTariffBadge = styled.div
  .attrs({ className: sidebarUserClasses['update-tariff-badge'] })
  .withConfig({ componentId: sidebarUserClasses['update-tariff-badge'] })({});

export interface SidebarUserInfoUpdateTariffBadgeTextProps {
  children?: string;
}

/** The name of a tariff in its color. */
export const SidebarUserInfoUpdateTariffBadgeText = styled(Typography)
  .attrs<SidebarUserInfoUpdateTariffBadgeTextProps>(({ children }) => ({
    variant: 'body-m-semibold',
    className: getTariffBadgeTextClassName(children),
  }))
  .withConfig({
    componentId: sidebarUserClasses['update-tariff-badge-text'],
  })({});

const logoutIcon = <LogoutIcon />;

/** The `logout` of a SidebarUser: a Button of the `text` variant. */
export const SidebarUserInfoLogoutButton = styled(Button)
  .attrs({
    variant: 'text',
    iconSize: 18,
    children: logoutIcon,
    className: sidebarUserClasses['logout-button'],
  })
  .withConfig({ componentId: sidebarUserClasses['logout-button'] })({});
