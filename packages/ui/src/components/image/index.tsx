/* eslint-disable react/no-unknown-property */
import React, {
  forwardRef,
  LinkHTMLAttributes,
  useCallback,
  useRef,
  useState,
} from 'react';
import { useTheme } from '../../theme';
import { useIsomorphicLayoutEffect } from '@/ui/utils';
import { Skeleton } from '@/ui/components/skeleton';
import {
  getImageImgStyles,
  getImageSize,
  imageClasses,
  joinClassNames,
} from './class-names';
import { ImageLoadingVariant } from './types';

export interface ImageAdaptive {
  src: string;
  width?: string | number;
  height?: string | number;
}

export interface ImageSrc {
  mobile?: string | ImageAdaptive;
  tablet?: string | ImageAdaptive;
  desktop?: string | ImageAdaptive;
}

export interface ImageProps
  extends Omit<
    React.ComponentProps<'img'>,
    'src' | 'alt' | 'width' | 'height' | 'loading'
  > {
  src?: string | ImageSrc;
  width?: string | number;
  height?: string | number;
  alt?: string;
  preload?: boolean;
  loading?: ImageLoadingVariant;
  /**
   * Native lazy loading (`loading="lazy"` on the `<img>`). With the skeleton,
   * the hidden image stays laid out (absolutely positioned and transparent),
   * so the browser can still start loading it; place the image in a
   * positioned container.
   */
  lazy?: boolean;
  /**
   * `decoding` of the `<img>`. A `lazy` image decodes off the main thread
   * (`async`) unless set; other images keep the browser default, so an
   * image above the fold or one whose `src` changes is not shown a frame
   * later.
   */
  decoding?: React.ComponentProps<'img'>['decoding'];
  fetchPriority?: LinkHTMLAttributes<HTMLLinkElement>['fetchPriority'];
}

const getAdaptiveSrc = (src: string | ImageAdaptive | undefined) =>
  typeof src === 'object' ? src.src : src;

const getAdaptiveSize = (
  src: string | ImageAdaptive | undefined,
  size: 'width' | 'height',
) => (typeof src === 'object' ? src[size] : undefined);

const getSrcKey = (src: ImageProps['src']): string => {
  if (typeof src !== 'object') {
    return src ?? '';
  }

  return [src.mobile, src.tablet, src.desktop].map(getAdaptiveSrc).join('|');
};

export const Image = forwardRef<HTMLImageElement, ImageProps>(
  (
    {
      src,
      alt,
      width,
      height,
      preload = false,
      loading = 'default',
      lazy = false,
      decoding = lazy ? 'async' : undefined,
      fetchPriority,
      ...props
    },
    ref,
  ) => {
    const theme = useTheme();

    const [isLoading, setIsLoading] = useState(true);
    const isHidden = loading === 'skeleton' && isLoading;

    // Show the skeleton again when the image changes.
    const srcKey = getSrcKey(src);
    const [prevSrcKey, setPrevSrcKey] = useState(srcKey);
    if (prevSrcKey !== srcKey) {
      setPrevSrcKey(srcKey);
      setIsLoading(true);
    }

    const imgRef = useRef<HTMLImageElement | null>(null);
    const setImgRef = useCallback(
      (node: HTMLImageElement | null) => {
        imgRef.current = node;

        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    // A cached image (or one loaded before hydration) may be complete before
    // React listens to its load event.
    useIsomorphicLayoutEffect(() => {
      const img = imgRef.current;

      if (img && img.complete && img.naturalWidth > 0) {
        setIsLoading(false);
      }
    }, [srcKey]);

    const { onLoad } = props;
    const handleLoad = useCallback<React.ReactEventHandler<HTMLImageElement>>(
      (event) => {
        setIsLoading(false);
        onLoad?.(event);
      },
      [onLoad],
    );

    const pictureImgSrc =
      typeof src === 'object'
        ? (src.desktop ?? src.tablet ?? src.mobile)
        : undefined;

    // A styled() wrapper with `forwardedAs` picks the element, as it did when
    // Image rendered styled components.
    const { as: Component, ...elementProps } = props as typeof props & {
      as?: React.ElementType;
    };
    // The classes and the size properties of an <img>, before the className
    // and style of a styled() wrapper, as ImageImg merged them.
    const getImgProps = ({
      className,
      style,
      ...options
    }: Pick<ImageProps, 'width' | 'height' | 'className' | 'style'> & {
      lazy: boolean;
    }) => {
      const styles = getImageImgStyles({ hidden: isHidden, ...options });

      return {
        className: joinClassNames(
          imageClasses.root,
          styles.className,
          className,
        ),
        style: { ...style, ...styles.style },
      };
    };
    const Img: React.ElementType = Component ?? 'img';
    const Picture: React.ElementType = Component ?? 'picture';

    return (
      <>
        {isHidden && (
          <Skeleton
            className={joinClassNames(
              imageClasses.skeleton,
              typeof width === 'number' && imageClasses['skeleton-width'],
              typeof height === 'number' && imageClasses['skeleton-height'],
              props.className,
            )}
            width={
              typeof width === 'number' ? getImageSize('width', width) : width
            }
            height={
              typeof height === 'number'
                ? getImageSize('height', height)
                : height
            }
          />
        )}
        {typeof src === 'string' && (
          <Img
            ref={setImgRef}
            loading={lazy ? 'lazy' : undefined}
            decoding={decoding}
            {...elementProps}
            {...getImgProps({
              width,
              height,
              lazy,
              className: elementProps.className,
              style: elementProps.style,
            })}
            src={src}
            width={width}
            height={height}
            alt={alt}
            onLoad={handleLoad}
          />
        )}
        {typeof src === 'object' && (
          <Picture
            {...elementProps}
            className={joinClassNames(
              isHidden && imageClasses['picture-hidden'],
              elementProps.className,
            )}
          >
            {src.mobile && (
              <source
                srcSet={getAdaptiveSrc(src.mobile)}
                width={getAdaptiveSize(src.mobile, 'width')}
                height={getAdaptiveSize(src.mobile, 'height')}
                media={`(max-width: ${theme.mobile.maxWidth})`}
              />
            )}
            {src.tablet && (
              <source
                srcSet={getAdaptiveSrc(src.tablet)}
                width={getAdaptiveSize(src.tablet, 'width')}
                height={getAdaptiveSize(src.tablet, 'height')}
                media={`(max-width: ${theme.tablet.maxWidth})`}
              />
            )}
            {/* The load event fires on the <img> only, so it is always
                rendered: without a desktop source it falls back to the
                tablet or the mobile one. */}
            {pictureImgSrc && (
              <img
                ref={setImgRef}
                loading={lazy && loading !== 'skeleton' ? 'lazy' : undefined}
                decoding={decoding}
                {...getImgProps({
                  width: getAdaptiveSize(pictureImgSrc, 'width'),
                  height: getAdaptiveSize(pictureImgSrc, 'height'),
                  lazy: false,
                })}
                src={getAdaptiveSrc(pictureImgSrc)}
                width={getAdaptiveSize(pictureImgSrc, 'width')}
                height={getAdaptiveSize(pictureImgSrc, 'height')}
                alt={alt}
                onLoad={handleLoad}
              />
            )}
          </Picture>
        )}
        {/* React 19 hoists these <link> elements into <head>. */}
        {preload && typeof src === 'string' && (
          <link
            rel="preload"
            href={src}
            as="image"
            fetchPriority={fetchPriority}
          />
        )}
        {preload && typeof src === 'object' && src.mobile && (
          <link
            rel="preload"
            href={getAdaptiveSrc(src.mobile)}
            as="image"
            media={`(max-width: ${theme.mobile.maxWidth})`}
            fetchPriority={fetchPriority}
          />
        )}
        {preload && typeof src === 'object' && src.tablet && (
          <link
            rel="preload"
            fetchPriority={fetchPriority}
            href={getAdaptiveSrc(src.tablet)}
            as="image"
            media={`(min-width: ${parseInt(theme.mobile.maxWidth) + 0.1}px) and (max-width: ${theme.tablet.maxWidth})`}
          />
        )}
        {preload && typeof src === 'object' && src.desktop && (
          <link
            rel="preload"
            fetchPriority={fetchPriority}
            href={getAdaptiveSrc(src.desktop)}
            as="image"
            media={`(min-width: ${parseInt(theme.tablet.maxWidth) + 0.1}px)`}
          />
        )}
      </>
    );
  },
);

export * from './types';
export * from './styled';
