import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { Image } from '@/ui/components/image';
import { ChipVariant } from './types';
import { chipClasses, getChipClassName } from './class-names';

// Chip renders plain elements with the classes of `styles.module.scss`. The
// styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own, but ChipImage.

export interface ChipStyledProps {
  $variant: ChipVariant;
}

/** @deprecated Use `Chip`. */
export const ChipStyled = styled.div.attrs<ChipStyledProps>(({ $variant }) => ({
  className: getChipClassName($variant),
}))``;

/** @deprecated Use `Chip`, its content is laid out so. */
export const ChipIncludes = styled(ChipStyled).attrs({
  className: chipClasses.includes,
})``;

/**
 * An image in a chip (`image` or `start` of Chip). Still a styled component
 * with its own rule: the skeleton Image shows while loading sets
 * `border-radius: 0px` in a styled-components rule, which comes after any
 * static CSS of the same specificity. As a styled-components rule declared
 * later, the radius below wins over it as before.
 */
export const ChipImage = styled(Image).attrs({ width: 18, height: 18 })`
  border-radius: 2px;
`;

/** @deprecated Use `Chip` with a string child. */
export const ChipText = styled(Typography).attrs({
  variant: 'body-s-medium',
  className: chipClasses.text,
})``;

/** @deprecated Use `Chip` with `onDelete`. */
export const ChipDeleteButton = styled(Button).attrs({
  variant: 'text',
  iconSize: 12,
  children: <CloseIcon />,
})``;
