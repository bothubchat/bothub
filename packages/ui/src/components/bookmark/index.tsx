import React, { useCallback, useRef } from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { bookmarkClasses, getBookmarkClassName } from './class-names';

export interface BookmarkDefaultProps extends React.PropsWithChildren {
  active?: boolean;
  disableClose?: boolean;
  skeleton?: false;
}

export interface BookmarkSkeletonProps {
  skeleton: true;
}

export type BookmarkProps = (BookmarkDefaultProps | BookmarkSkeletonProps) & {
  className?: string;
  onClick?: React.MouseEventHandler<HTMLSpanElement>;
  onClose?: React.MouseEventHandler<HTMLSpanElement>;
  closeAriaLabel?: string;
};

// One element for every close button: a memoized Button with the same props
// isn't rendered again.
const closeIcon = <CloseIcon />;

/** A tab of the bookmark bar. Styled with an SCSS module. */
export const Bookmark: React.FC<BookmarkProps> = ({
  className,
  closeAriaLabel,
  ...props
}) => {
  const isActive = (props.skeleton ? false : props.active) ?? false;
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const { onClick, onClose } = props;
  // A click on the close button must not activate the bookmark as well.
  // It is filtered here instead of stopping propagation, so listeners on
  // the document still get the click.
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLSpanElement>) => {
      if (closeButtonRef.current?.contains(event.target as Node)) {
        return;
      }

      onClick?.(event);
    },
    [onClick],
  );
  const handleWheelClick = useCallback(
    (event: React.MouseEvent<HTMLSpanElement>) => {
      if (event.button === 1) {
        onClose?.(event);
      }
    },
    [onClose],
  );
  const classNames = getBookmarkClassName(isActive, props.skeleton ?? false);

  return (
    <span
      className={className ? `${classNames} ${className}` : classNames}
      onClick={handleClick}
      onAuxClick={handleWheelClick}
    >
      <Typography
        variant="body-m-semibold"
        component="span"
        className={bookmarkClasses.name}
      >
        {!props.skeleton && props.children}
        {props.skeleton && <Skeleton width={80} />}
      </Typography>
      {!props.skeleton && !props.disableClose && (
        <Button
          ref={closeButtonRef}
          variant="text"
          iconSize={14}
          aria-label={closeAriaLabel}
          onClick={props.onClose}
        >
          {closeIcon}
        </Button>
      )}
      {props.skeleton && (
        <Skeleton
          width={18}
          height={18}
        />
      )}
    </span>
  );
};

export * from './card';
export * from './list';
