import React, { memo, useCallback, useEffect, useState } from 'react';
import { Portal } from '@/ui/components/portal';
import { Backdrop } from '@/ui/components/backdrop';
import { Button } from '@/ui/components/button';
import { Container } from '@/ui/components/container';
import { Image } from '@/ui/components/image';
import { ArrowNarrowLeftIcon } from '@/ui/icons/arrow-narrow-left';
import { ArrowNarrowRightIcon } from '@/ui/icons/arrow-narrow-right';
import { ZoommableImage } from './zoommable-image';
import { ImageFullScreenData, ImageFullScreenDataItem } from './types';
import { ImageFullScreenProvider } from './context';
import { useCarousel, useEscapeLayer, useEventCallback } from '@/ui/utils';
import {
  getImageFullScreenCarouselButtonsStyle,
  getImageFullScreenPreviewImageClassName,
  imageFullScreenClasses as classes,
} from './class-names';

export type ImageFullScreenCloseEventHandler = () => unknown;

export type ImageFullScreenChangeEventHandler = (
  item: ImageFullScreenDataItem,
) => unknown;

export interface ImageFullScreenProps
  extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  open: boolean;
  data: ImageFullScreenData;
  item?: string | ImageFullScreenDataItem;
  author?: React.ReactNode;
  toolbar?: React.ReactNode;
  onChange?: ImageFullScreenChangeEventHandler;
  onClose?: ImageFullScreenCloseEventHandler;
}

/** Slides further than this from the active one render no image. */
const RENDERED_SLIDES_RADIUS = 1;

interface ImageFullScreenSlideContentProps {
  item: ImageFullScreenDataItem;
  isRendered: boolean;
  onZoomStart: () => void;
  onZoomEnd: () => void;
}

const ImageFullScreenSlideContent = memo(
  ({
    item,
    isRendered,
    onZoomStart,
    onZoomEnd,
  }: ImageFullScreenSlideContentProps) => (
    <div className={classes.slide}>
      {isRendered && (
        <ZoommableImage
          className={classes.image}
          imageProps={{
            src: item.url,
            alt: item.name,
            width: item.width,
            height: item.height,
            loading: 'skeleton',
          }}
          onZoomStart={onZoomStart}
          onZoomEnd={onZoomEnd}
        />
      )}
    </div>
  ),
);

interface ImageFullScreenThumbnailProps {
  item: ImageFullScreenDataItem;
  index: number;
  active: boolean;
  onClick: React.MouseEventHandler<HTMLImageElement>;
}

const ImageFullScreenThumbnail = memo(
  ({ item, index, active, onClick }: ImageFullScreenThumbnailProps) => (
    <span className={classes['preview-image-wrapper']}>
      {/* 64px, as the attrs of the former styled(Image) always set it, over
          the size of the item */}
      <Image
        className={getImageFullScreenPreviewImageClassName(active)}
        src={item.previewUrl ?? item.url}
        width={64}
        height={64}
        loading="skeleton"
        alt={item.name}
        lazy
        decoding="async"
        data-index={index}
        onClick={onClick}
      />
    </span>
  ),
);

type ImageFullScreenOpenedProps = Omit<ImageFullScreenProps, 'open'>;

/*
 * Mounted only while the viewer is open, so every opening starts from the
 * `item` slide and without a zoom left over from the previous time.
 */
const ImageFullScreenOpened: React.FC<ImageFullScreenOpenedProps> = ({
  data,
  item,
  author,
  toolbar,
  onChange,
  onClose,
}) => {
  const [isZooming, setIsZooming] = useState(false);

  const handleSlideChange = useCallback(
    (newIndex: number) => {
      onChange?.(data[newIndex]);
    },
    [onChange, data],
  );

  const {
    activeSlideIndex,
    isPrevAllowed,
    isNextAllowed,
    goPrev,
    goNext,
    goToSlide,
    carouselProps,
  } = useCarousel({
    slidesCount: data.length,
    onSlideChange: handleSlideChange,
    enableSwipes: !isZooming,
    defaultIndex: () => {
      if (!item) {
        return 0;
      }

      const itemId = typeof item === 'object' ? item.id : item;

      return Math.max(
        0,
        data.findIndex(({ id }) => id === itemId),
      );
    },
  });
  const activeItem: ImageFullScreenDataItem | null =
    data[activeSlideIndex] ?? null;

  const handleZoomStart = useCallback(() => setIsZooming(true), []);
  const handleZoomEnd = useCallback(() => setIsZooming(false), []);

  const handleClose = useEventCallback(onClose);

  const handlePreviewClick = useCallback(
    (event: React.MouseEvent<HTMLImageElement>) => {
      goToSlide(Number(event.currentTarget.dataset.index));
    },
    [goToSlide],
  );

  // Only the topmost overlay closes on Escape, e.g. not a modal underneath.
  useEscapeLayer(true, handleClose);

  useEffect(() => {
    const keyDownListener = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'ArrowLeft':
          goPrev();
          break;
        case 'ArrowRight':
          goNext();
          break;
      }
    };

    document.addEventListener('keydown', keyDownListener);

    return () => {
      document.removeEventListener('keydown', keyDownListener);
    };
  }, [goPrev, goNext]);

  return (
    <ImageFullScreenProvider
      data={data}
      activeItem={activeItem}
    >
      <Portal>
        <div
          className={classes.root}
          role="dialog"
          aria-modal="true"
        >
          <Backdrop
            className={classes.backdrop}
            open
            onClick={onClose}
          />
          <Container className={classes.container}>
            <div className={classes.content}>
              {(author || toolbar) && (
                <div className={classes['top-block']}>
                  <div className={classes['top-block-content']}>
                    {author}
                    {toolbar}
                  </div>
                </div>
              )}
              <div className={classes.main}>
                <div className={classes.carousel}>
                  <div
                    className={classes['carousel-container']}
                    {...carouselProps}
                  >
                    {data.map((item, index) => (
                      <ImageFullScreenSlideContent
                        key={item.id ?? item.url}
                        item={item}
                        isRendered={
                          Math.abs(index - activeSlideIndex) <=
                          RENDERED_SLIDES_RADIUS
                        }
                        onZoomStart={handleZoomStart}
                        onZoomEnd={handleZoomEnd}
                      />
                    ))}
                  </div>

                  {data.length > 1 && !isZooming && (
                    <div
                      className={classes['carousel-buttons']}
                      style={getImageFullScreenCarouselButtonsStyle(
                        activeItem?.width ?? 0,
                      )}
                    >
                      <Button
                        className={classes['carousel-button']}
                        disabled={!isPrevAllowed}
                        onClick={goPrev}
                      >
                        <ArrowNarrowLeftIcon />
                      </Button>
                      <Button
                        className={classes['carousel-button']}
                        disabled={!isNextAllowed}
                        onClick={goNext}
                      >
                        <ArrowNarrowRightIcon />
                      </Button>
                    </div>
                  )}
                </div>

                {data.length > 1 && (
                  <div className={classes.preview}>
                    <div className={classes['preview-images']}>
                      {data.map((item, index) => (
                        <ImageFullScreenThumbnail
                          key={item.id ?? item.previewUrl ?? item.url}
                          item={item}
                          index={index}
                          active={item === activeItem}
                          onClick={handlePreviewClick}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Container>
        </div>
      </Portal>
    </ImageFullScreenProvider>
  );
};

/**
 * A full screen viewer of images: a carousel with previews, zoom on double
 * click and a top block with the `author` and `toolbar`. Rendered into the
 * portal, styled with an SCSS module.
 */
export const ImageFullScreen: React.FC<ImageFullScreenProps> = ({
  open,
  ...props
}) => (open ? <ImageFullScreenOpened {...props} /> : null);

export * from './types';
export * from './context';
export * from './styled';
