import React, { useCallback } from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import {
  bookmarkCardClasses as classes,
  getBookmarkCardClassName,
  getBookmarkCardLineClassName,
  getBookmarkCardLineStyle,
} from './class-names';

export interface BookmarkCardProps extends React.PropsWithChildren {
  name?: string;
  actions?: React.ReactNode;
  color?: string;
  skeleton?: boolean;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => unknown;
}

const lineClassName = getBookmarkCardLineClassName(false);
const skeletonLineClassName = getBookmarkCardLineClassName(true);

/** A card of a bookmark with its chats. Styled with an SCSS module. */
export const BookmarkCard: React.FC<BookmarkCardProps> = ({
  name,
  actions,
  color,
  skeleton = false,
  children,
  onClick,
}) => {
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(event);
    },
    [onClick],
  );

  return (
    <div
      className={getBookmarkCardClassName(skeleton)}
      onClick={handleClick}
    >
      <div className={classes.content}>
        {!skeleton && (
          <div
            className={lineClassName}
            style={getBookmarkCardLineStyle(color)}
          />
        )}
        {skeleton && (
          <Skeleton
            variant="rectangular"
            className={skeletonLineClassName}
          />
        )}
        <div className={classes.main}>
          <div className={classes.head}>
            <Typography
              variant="body-m-semibold"
              className={classes.name}
            >
              {!skeleton && name}
              {skeleton && <Skeleton />}
            </Typography>
            {actions}
          </div>
          <div className={classes.body}>
            <div className={classes.chats}>
              <div className={classes['chat-list']}>{children}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export * from './styled';
export * from './chat';
