import { styled } from 'styled-components';
import { Typography, TypographyProps } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { DescriptionCardVariant, TDescriptionCard } from './types';
import {
  descriptionCardClasses as classes,
  getDescriptionCardBackgroundClassName,
  getDescriptionCardBackgroundWrapperClassName,
  getDescriptionCardBorderWrapperClassName,
  getDescriptionCardClassName,
  getDescriptionCardContentClassName,
} from './class-names';

// DescriptionCard renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for the apps, which
// fill the cards with them (nextjs-client: DescriptionCardText,
// DescriptionCardButtonsWrapper, DescriptionCardButton, the list parts,
// styled(DescriptionCardTitle)): they add those classes and no rules of
// their own, and the component id of a part is its class, so a
// `${DescriptionCardTitle}` selector matches the title of a DescriptionCard
// too and the rules of a `main` card for its title and buttons reach the
// parts the apps render. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the ids.

export interface DescriptionCardBorderWrapperProps {
  $variant: DescriptionCardVariant;
}

/** @deprecated Use `DescriptionCard`. */
export const DescriptionCardBorderWrapper = styled.div
  .attrs<DescriptionCardBorderWrapperProps>(({ $variant }) => ({
    className: getDescriptionCardBorderWrapperClassName($variant),
  }))
  .withConfig({ componentId: classes['border-wrapper'] })({});

export interface DescriptionCardBackgroundWrapperProps {
  $variant: DescriptionCardVariant;
}

/** @deprecated Use `DescriptionCard`. */
export const DescriptionCardBackgroundWrapper = styled.div
  .attrs<DescriptionCardBackgroundWrapperProps>({
    className: getDescriptionCardBackgroundWrapperClassName(),
  })
  .withConfig({ componentId: classes['background-wrapper'] })({});

/** @deprecated Use `DescriptionCard`. */
export const DescriptionCardContent = styled.div
  .attrs<{ $variant: DescriptionCardVariant }>(({ $variant }) => ({
    className: getDescriptionCardContentClassName($variant),
  }))
  .withConfig({ componentId: classes.content })({});

/** @deprecated Use `DescriptionCard`. */
export const DescriptionCardBackground = styled.div
  .attrs<{ $variant: DescriptionCardVariant }>(({ $variant }) => ({
    className: getDescriptionCardBackgroundClassName($variant),
  }))
  .withConfig({ componentId: classes.background })({});

export interface DescriptionCardTitleProps extends TypographyProps {
  $variant: DescriptionCardVariant;
}

/** The title of a card, for a `title` that isn't a plain string. */
export const DescriptionCardTitle = styled(Typography)
  .attrs({
    variant: 'body-xl-semibold',
    component: 'h3',
    className: classes.title,
  })
  .withConfig({ componentId: classes.title })({});

/** @deprecated Use `DescriptionCard` with `variant="tertiary"`. */
export const DescriptionCardTertiaryTitle = styled(Typography)
  .attrs({ variant: 'body-m-semibold', className: classes['tertiary-title'] })
  .withConfig({ componentId: classes['tertiary-title'] })({});

/** The text of a card, for a `text` that isn't a plain string. */
export const DescriptionCardText = styled(Typography)
  .attrs({ variant: 'body-m-regular', component: 'p', className: classes.text })
  .withConfig({ componentId: classes.text })({});

/** @deprecated Use `DescriptionCard` with `variant="tertiary"`. */
export const DescriptionCardTertiaryText = styled(Typography)
  .attrs({
    variant: 'body-m-regular',
    component: 'p',
    className: classes['tertiary-text'],
  })
  .withConfig({ componentId: classes['tertiary-text'] })({});

/** The buttons of a card (DescriptionCardButton), a child of it. */
export const DescriptionCardButtonsWrapper = styled.div
  .attrs({ className: classes.buttons })
  .withConfig({ componentId: classes.buttons })({});

export const DescriptionCardButton = styled(Button)``;

/** @deprecated Use `DescriptionCard`. */
export const DescriptionCardStyled = styled.div
  .attrs<{
    $variant: DescriptionCardVariant;
    $descriptionCardType?: TDescriptionCard;
  }>(({ $variant, $descriptionCardType }) => ({
    className: getDescriptionCardClassName($variant, $descriptionCardType),
  }))
  .withConfig({ componentId: classes.root })({});

/** A list of a card (DescriptionCardLiStled items), a child of it. */
export const DescriptionCardUlStyled = styled.ul
  .attrs({ className: classes.list })
  .withConfig({ componentId: classes.list })({});

/** An item of DescriptionCardUlStyled: an icon and DescriptionCardLiContent. */
export const DescriptionCardLiStled = styled.li
  .attrs({ className: classes['list-item'] })
  .withConfig({ componentId: classes['list-item'] })({});

export const DescriptionCardLiContent = styled(Typography).attrs({
  variant: 'body-m-medium',
})``;
