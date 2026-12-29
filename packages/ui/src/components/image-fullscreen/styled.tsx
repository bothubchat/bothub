import { styled } from 'styled-components';
import { Avatar } from '@/ui/components/avatar';
import { Typography } from '@/ui/components/typography';
import { Badge } from '@/ui/components/badge';
import { Backdrop } from '@/ui/components/backdrop';
import { Image } from '@/ui/components/image';
import { Button } from '@/ui/components/button';
import { Container } from '@/ui/components/container';
import { ArrowNarrowLeftIcon } from '@/ui/icons/arrow-narrow-left';
import { ArrowNarrowRightIcon } from '@/ui/icons/arrow-narrow-right';
import { ZoommableImage } from './zoommable-image';
import {
  getImageFullScreenCarouselButtonsStyle,
  getImageFullScreenPreviewImageClassName,
  imageFullScreenClasses as classes,
} from './class-names';

// ImageFullScreen renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for code that uses
// them directly: they add those classes and no rules of their own, and the
// component id of a part with rules is its class, so `${ImageFullScreenAuthor}`
// in a styled component still selects it. Called without a template
// literal, so that babel-plugin-styled-components doesn't replace the ids.
// The apps fill the top block with the author and toolbar parts (client,
// nextjs-client); the other parts are @deprecated.

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenStyled = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenBackdrop = styled(Backdrop)
  .attrs({ className: classes.backdrop })
  .withConfig({ componentId: classes.backdrop })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenContainer = styled(Container)
  .attrs({ className: classes.container })
  .withConfig({ componentId: classes.container })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenContent = styled.div
  .attrs({ className: classes.content })
  .withConfig({ componentId: classes.content })({});

/** @deprecated Use `ImageFullScreen` with `author` and `toolbar`. */
export const ImageFullScreenTopBlock = styled.div
  .attrs({ className: classes['top-block'] })
  .withConfig({ componentId: classes['top-block'] })({});

/** @deprecated Use `ImageFullScreen` with `author` and `toolbar`. */
export const ImageFullScreenTopBlockContent = styled.div
  .attrs({ className: classes['top-block-content'] })
  .withConfig({ componentId: classes['top-block-content'] })({});

/** The `author` of ImageFullScreen: an avatar, a name and a tag. */
export const ImageFullScreenAuthor = styled.div
  .attrs({ className: classes.author })
  .withConfig({ componentId: classes.author })({});

export const ImageFullScreenAuthorAvatar = styled(Avatar).attrs({ size: 30 })``;

export const ImageFullScreenAuthorName = styled(Typography)
  .attrs({ variant: 'body-m-medium', className: classes['author-name'] })
  .withConfig({ componentId: classes['author-name'] })({});

export const ImageFullScreenAuthorTag = styled(Badge).attrs({
  variant: 'info',
})``;

/** The `toolbar` of ImageFullScreen. */
export const ImageFullScreenToolbar = styled.div``;

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenMain = styled.div
  .attrs({ className: classes.main })
  .withConfig({ componentId: classes.main })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenCarousel = styled.div
  .attrs({ className: classes.carousel })
  .withConfig({ componentId: classes.carousel })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenCarouselContainer = styled.div
  .attrs({ className: classes['carousel-container'] })
  .withConfig({ componentId: classes['carousel-container'] })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenSlide = styled.div
  .attrs({ className: classes.slide })
  .withConfig({ componentId: classes.slide })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenImage = styled(ZoommableImage)
  .attrs({ className: classes.image })
  .withConfig({ componentId: classes.image })({});

export interface ImageFullScreenCarouselButtonsProps {
  $imageWidth: number;
}

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenCarouselButtons = styled.div
  .attrs<ImageFullScreenCarouselButtonsProps>(({ $imageWidth, style }) => ({
    className: classes['carousel-buttons'],
    style: { ...getImageFullScreenCarouselButtonsStyle($imageWidth), ...style },
  }))
  .withConfig({ componentId: classes['carousel-buttons'] })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenCarouselPrevButton = styled(Button).attrs({
  children: <ArrowNarrowLeftIcon />,
  className: classes['carousel-button'],
})``;

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenCarouselNextButton = styled(Button).attrs({
  children: <ArrowNarrowRightIcon />,
  className: classes['carousel-button'],
})``;

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenPreview = styled.div
  .attrs({ className: classes.preview })
  .withConfig({ componentId: classes.preview })({});

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenPreviewImages = styled.div
  .attrs({ className: classes['preview-images'] })
  .withConfig({ componentId: classes['preview-images'] })({});

/**
 * @deprecated Use `ImageFullScreen`. Positions the hidden lazy image over
 * the skeleton while it loads.
 */
export const ImageFullScreenPreviewImageWrapper = styled.span
  .attrs({ className: classes['preview-image-wrapper'] })
  .withConfig({ componentId: classes['preview-image-wrapper'] })({});

export interface ImageFullScreenPreviewImageProps {
  $active: boolean;
}

/** @deprecated Use `ImageFullScreen`. */
export const ImageFullScreenPreviewImage = styled(Image)
  .attrs<ImageFullScreenPreviewImageProps>(({ $active }) => ({
    width: 64,
    height: 64,
    loading: 'skeleton',
    className: getImageFullScreenPreviewImageClassName($active),
  }))
  .withConfig({ componentId: classes['preview-image'] })({});
