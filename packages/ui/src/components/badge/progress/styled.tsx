import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { LoaderCircularIcon } from '@/ui/icons/loader-circular';
import { BadgeProgressColor } from './types';
import {
  badgeProgressClasses as classes,
  getBadgeProgressClassName,
  getBadgeProgressLineClassName,
} from './class-names';

// BadgeProgress renders plain elements with the classes of
// `styles.module.scss`. The styled parts below add those classes and no
// rules of their own. Their component id is their class, so `${Part}`
// selects the elements of BadgeProgress too; called without a template
// literal, so that babel-plugin-styled-components doesn't replace the ids.

export interface BadgeProgressStyledProps {
  $color: BadgeProgressColor;
}

/** @deprecated Use `BadgeProgress`. */
export const BadgeProgressStyled = styled.div
  .attrs<BadgeProgressStyledProps>(({ $color }) => ({
    className: getBadgeProgressClassName($color),
  }))
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `BadgeProgress`. */
export const BadgeProgressBackground = styled.div
  .attrs({ className: classes.background })
  .withConfig({ componentId: classes.background })({});

export interface BadgeProgressLineProps {
  $color: BadgeProgressColor;
}

/** @deprecated Use `BadgeProgress`. */
export const BadgeProgressLine = styled.div
  .attrs<BadgeProgressLineProps>(({ $color }) => ({
    className: getBadgeProgressLineClassName($color),
  }))
  .withConfig({ componentId: classes.line })({});

/** @deprecated Use `BadgeProgress` with `value`. */
export const BadgeProgressLineFilled = styled.div
  .attrs({ className: classes['line-filled'] })
  .withConfig({ componentId: classes['line-filled'] })({});

/** @deprecated Use `BadgeProgress`. */
export const BadgeProgressContent = styled.div
  .attrs({ className: classes.content })
  .withConfig({ componentId: classes.content })({});

/** @deprecated Use `BadgeProgress`. */
export const BadgeProgressLoader = styled(LoaderCircularIcon).attrs({
  size: 16,
})``;

/** The text of the badge, for children that aren't a plain string. */
export const BadgeProgressText = styled(Typography)
  .attrs({ variant: 'body-s-regular', className: classes.text })
  .withConfig({ componentId: classes.text })({});

/** A bold part of BadgeProgressText. */
export const BadgeProgressTextBold = styled(Typography)
  .attrs({ variant: 'body-s-medium', className: classes['text-bold'] })
  .withConfig({ componentId: classes['text-bold'] })({});
