import { styled } from 'styled-components';
import { Skeleton } from '@/ui/components/skeleton';
import {
  getImageImgStyles,
  getImageSize,
  imageClasses,
  joinClassNames,
} from './class-names';

// Image renders plain elements with the classes of `styles.module.scss`. The
// styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own.

export interface ImageImgProps {
  $hidden: boolean;
  $lazy?: boolean;
}

/**
 * The <img> of an Image. Its component id is the class every <img> of an
 * Image has (`bh-image`), so `${ImageImg}` in a styled component selects
 * them. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const ImageImg = styled.img
  .attrs<ImageImgProps>(({ $hidden, $lazy, width, height }) =>
    getImageImgStyles({ hidden: $hidden, lazy: $lazy, width, height }),
  )
  .withConfig({ componentId: imageClasses.root })({});

export interface ImagePictureProps {
  $hidden: boolean;
}

/** @deprecated Use `Image` with an adaptive `src`. */
export const ImagePicture = styled.picture.attrs<ImagePictureProps>(
  ({ $hidden }) => ({
    className: $hidden ? imageClasses['picture-hidden'] : undefined,
  }),
)``;

/** @deprecated Use `Image` with an adaptive `src`. */
export const ImageSource = styled.source``;

export interface ImageSkeletonProps {
  $width?: string | number;
  $height?: string | number;
}

/** @deprecated Use `Image` with `loading="skeleton"`. */
export const ImageSkeleton = styled(Skeleton).attrs<ImageSkeletonProps>(
  ({ $width, $height, width, height }) => ({
    className: joinClassNames(
      imageClasses.skeleton,
      typeof $width === 'number' && imageClasses['skeleton-width'],
      typeof $height === 'number' && imageClasses['skeleton-height'],
    ),
    width: typeof $width === 'number' ? getImageSize('width', $width) : width,
    height:
      typeof $height === 'number' ? getImageSize('height', $height) : height,
  }),
)``;
