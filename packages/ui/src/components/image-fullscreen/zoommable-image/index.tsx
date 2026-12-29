import React, { useCallback, useEffect, useState, useRef } from 'react';
// The CSS of Skeleton and Image first: the image class overrides the radius
// of an Image and of its skeleton at the same specificity. Their modules,
// not the components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/image/styles.module.scss';
import { Image, ImageProps } from '@/ui/components/image';
import { useEventCallback } from '@/ui/utils';
import classes from './styles.module.scss';

export interface ZoommableImageProps {
  className?: string;
  imageProps?: ImageProps;
  onZoomStart?: () => void;
  onZoomEnd?: () => void;
}

export const ZoommableImage = ({
  imageProps,
  className,
  onZoomStart,
  onZoomEnd,
}: ZoommableImageProps) => {
  const [zoom, setZoom] = useState(1);
  const isZooming = zoom !== 1;
  const zoomRef = useRef(zoom);

  // An image unmounted while zoomed (the viewer was closed or the slide went
  // out of range) still ends its zoom, so the viewer does not stay in zoom mode.
  const handleZoomEnd = useEventCallback(onZoomEnd);
  useEffect(
    () => () => {
      if (zoomRef.current !== 1) {
        handleZoomEnd();
      }
    },
    [handleZoomEnd],
  );

  const [isDragging, setIsDragging] = useState(false);
  const positionRef = useRef({ x: 0, y: 0 });
  const lastMousePositionRef = useRef({ x: 0, y: 0 });
  const wrapperRef = useRef<HTMLDivElement>(null);

  const getBoundedPosition = useCallback(
    (x: number, y: number) => {
      if (!wrapperRef.current) return { x, y };

      const wrapper = wrapperRef.current.getBoundingClientRect();
      const boundX = (wrapper.width * (zoom - 1)) / 2;
      const boundY = (wrapper.height * (zoom - 1)) / 2;

      return {
        x: Math.max(-boundX, Math.min(boundX, x)),
        y: Math.max(-boundY, Math.min(boundY, y)),
      };
    },
    [zoom],
  );

  const updateTransform = useCallback(
    (zoom: number) => {
      if (wrapperRef.current) {
        const { x, y } = getBoundedPosition(
          positionRef.current.x,
          positionRef.current.y,
        );
        wrapperRef.current.style.transform =
          zoom !== 1 ? `translate(${x}px, ${y}px) scale(${zoom})` : '';
      }
    },
    [getBoundedPosition],
  );

  const onDoubleClick = useCallback(() => {
    if (wrapperRef.current) {
      wrapperRef.current.style.transition = 'transform 0.3s ease';
    }

    const newZoom = isZooming ? 1 : 2;
    if (newZoom === 2) {
      onZoomStart?.();
    } else {
      onZoomEnd?.();
    }
    setZoom(newZoom);
    zoomRef.current = newZoom;
    positionRef.current = { x: 0, y: 0 };
    updateTransform(newZoom);
  }, [isZooming, onZoomStart, onZoomEnd, updateTransform]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!isZooming) return;
      e.preventDefault();
      setIsDragging(true);
      lastMousePositionRef.current = { x: e.clientX, y: e.clientY };
    },
    [isZooming],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging || !isZooming) return;
      e.preventDefault();

      if (wrapperRef.current) {
        wrapperRef.current.style.transition = 'none';
      }

      const deltaX = e.clientX - lastMousePositionRef.current.x;
      const deltaY = e.clientY - lastMousePositionRef.current.y;

      const newPosition = {
        x: positionRef.current.x + deltaX,
        y: positionRef.current.y + deltaY,
      };

      positionRef.current = getBoundedPosition(newPosition.x, newPosition.y);
      lastMousePositionRef.current = { x: e.clientX, y: e.clientY };
      updateTransform(zoom);
    },
    [updateTransform, isDragging, zoom, isZooming, getBoundedPosition],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!isZooming) return;
      e.preventDefault();
      setIsDragging(false);
    },
    [isZooming],
  );

  return (
    <div className={className ? `${classes.root} ${className}` : classes.root}>
      <div
        className={classes.wrapper}
        ref={wrapperRef}
        onDoubleClick={onDoubleClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{
          cursor: isDragging ? 'grabbing' : 'grab',
          // A separate layer only while it is transformed.
          willChange: isZooming || isDragging ? 'transform' : undefined,
        }}
      >
        <Image
          {...imageProps}
          className={
            imageProps?.className
              ? `${classes.image} ${imageProps.className}`
              : classes.image
          }
          draggable="false"
        />
      </div>
    </div>
  );
};
