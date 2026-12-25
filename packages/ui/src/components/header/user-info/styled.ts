import React from 'react';
import { styled } from 'styled-components';
import { animated } from '@react-spring/web';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { Avatar } from '@/ui/components/avatar';
import {
  getHeaderUserInfoBodyClassName,
  getHeaderUserInfoClassName,
  getHeaderUserInfoHeadClassName,
  headerUserInfoClasses,
} from './class-names';

// HeaderUserInfo renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own.

export interface HeaderUserInfoHeadProps {
  $inMenu: boolean;
}

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoHead: React.FC<
  React.ComponentProps<'div'> & HeaderUserInfoHeadProps
> = styled(animated.div).attrs<HeaderUserInfoHeadProps>(({ $inMenu }) => ({
  className: getHeaderUserInfoHeadClassName($inMenu),
}))``;

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoStyled = styled.div.attrs<{ $inMenu: boolean }>(
  ({ $inMenu }) => ({ className: getHeaderUserInfoClassName($inMenu) }),
)``;

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoInfo = styled.div.attrs({
  className: headerUserInfoClasses.info,
})``;

/** The avatar of a HeaderUserInfo: an Avatar of 32px. */
export const HeaderUserInfoAvatar = styled(Avatar).attrs({ size: 32 })``;

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoInfoText = styled.span.attrs({
  className: headerUserInfoClasses['info-text'],
})``;

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoName = styled(Typography).attrs({
  variant: 'body-s-medium',
})``;

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoTokens = styled(Typography).attrs({
  variant: 'body-xs-regular',
})``;

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoArrow = styled(ArrowDownIcon).attrs({
  className: headerUserInfoClasses.arrow,
})``;

export interface HeaderUserInfoBodyProps {
  $inMenu: boolean;
}

/** @deprecated Use `HeaderUserInfo`. */
export const HeaderUserInfoBody = styled(
  animated.div,
).attrs<HeaderUserInfoBodyProps>(({ $inMenu }) => ({
  className: getHeaderUserInfoBodyClassName($inMenu),
}))``;

/**
 * The list of HeaderUserInfoItem in a HeaderUserInfo. Its component id is
 * its class (`bh-header-user-info__list`), so `${HeaderUserInfoList}` in a
 * styled component selects it. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const HeaderUserInfoList = styled.div
  .attrs({ className: headerUserInfoClasses.list })
  .withConfig({ componentId: headerUserInfoClasses.list })({});
