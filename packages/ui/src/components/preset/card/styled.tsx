import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { EditIcon } from '@/ui/icons/edit';
import { StarIcon } from '@/ui/icons/star';
import { Badge } from '@/ui/components/badge';
import { LoaderCircularGradientIcon } from '@/ui/icons/loader-circular-gradient';
import {
  getPresetCardClassName,
  getPresetCardDescriptionClassName,
  getPresetCardLineClassName,
  getPresetCardLineStyle,
  presetCardClasses,
} from './class-names';

// PresetCard renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for compatibility: they add those classes
// and no rules of their own. The parts that go into the props of a card
// (`actions`, `categories`) have the class as their component id, so
// `${PresetCardActions}` still selects them; called without a template
// literal, so that babel-plugin-styled-components doesn't replace the ids.

export interface PresetCardStyledProps {
  $skeleton: boolean;
  $loading: boolean;
}

/** @deprecated Use `PresetCard`. */
export const PresetCardStyled = styled.div.attrs<PresetCardStyledProps>(
  ({ $skeleton, $loading }) => ({
    className: getPresetCardClassName($skeleton, $loading),
  }),
)``;

/** @deprecated Use `PresetCard`. */
export const PresetCardContent = styled.div.attrs({
  className: presetCardClasses.content,
})``;

export interface PresetCardLineProps {
  $skeleton: boolean;
  $color?: string;
}

/**
 * @deprecated Use `PresetCard`. With `as={Skeleton}` it was the line of a
 * skeleton card.
 */
export const PresetCardLine = styled.div.attrs<PresetCardLineProps>(
  ({ $skeleton, $color, style }) => ({
    className: getPresetCardLineClassName($skeleton),
    style: $skeleton ? style : { ...style, ...getPresetCardLineStyle($color) },
  }),
)``;

/** @deprecated Use `PresetCard`. */
export const PresetCardMain = styled.div.attrs({
  className: presetCardClasses.main,
})``;

/** @deprecated Use `PresetCard`. */
export const PresetCardTop = styled.div.attrs({
  className: presetCardClasses.top,
})``;

/** @deprecated Use `PresetCard`. */
export const PresetCardNameActions = styled.div.attrs({
  className: presetCardClasses['name-actions'],
})``;

/** @deprecated Use `PresetCard` with a string `name`. */
export const PresetCardName = styled(Typography).attrs({
  variant: 'body-m-semibold',
  component: 'span',
})``;

/**
 * The `actions` of a card: shown while the card is hovered (always on a touch
 * screen).
 */
export const PresetCardActions = styled.div
  .attrs({ className: presetCardClasses.actions })
  .withConfig({ componentId: presetCardClasses.actions })({});

export const PresetCardAction = styled(Button).attrs({
  variant: 'text',
  iconSize: 18,
})``;

export const PresetCardFavoriteAction = styled(PresetCardAction).attrs({
  children: <StarIcon />,
})``;

export const PresetCardEditAction = styled(PresetCardAction).attrs({
  children: <EditIcon />,
})``;

export const PresetCardDeleteAction = styled(PresetCardAction).attrs({
  children: <CloseIcon />,
})``;

export interface PresetCardDescriptionProps {
  $skeleton?: boolean;
}

/** @deprecated Use `PresetCard` with a string `description`. */
export const PresetCardDescription = styled(
  Typography,
).attrs<PresetCardDescriptionProps>(({ $skeleton }) => ({
  variant: 'body-m-regular',
  className: getPresetCardDescriptionClassName($skeleton ?? false),
}))``;

/** The `categories` of a card. */
export const PresetCardCategories = styled.div
  .attrs({ className: presetCardClasses.categories })
  .withConfig({ componentId: presetCardClasses.categories })({});

/** A category in PresetCardCategories: a `blue` Badge. */
export const PresetCardCategory = styled(Badge)
  .attrs({ variant: 'blue', className: presetCardClasses.category })
  .withConfig({ componentId: presetCardClasses.category })({});

/** @deprecated Use `PresetCard` with `loading`. */
export const PresetCardLoader = styled(LoaderCircularGradientIcon).attrs({
  size: 18,
})``;
