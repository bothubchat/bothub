import React from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { ChatIcon } from '@/ui/icons/chat';
import { useTheme } from '@/ui/theme';
import classes from './styles.module.scss';

export interface BookmarkCardChatDefaultProps {
  name: string;
  skeleton?: false;
}

export interface BookmarkCardChatSkeletonProps {
  skeleton: true;
}

export type BookmarkCardChatProps =
  | BookmarkCardChatDefaultProps
  | BookmarkCardChatSkeletonProps;

/** A chat in a BookmarkCard. Styled with an SCSS module. */
export const BookmarkCardChat: React.FC<BookmarkCardChatProps> = ({
  ...props
}) => {
  const theme = useTheme();

  return (
    <div className={classes.root}>
      <IconProvider
        fill={
          props.skeleton
            ? theme.colors.grayScale.gray1
            : theme.colors.base.white
        }
      >
        <ChatIcon size={16} />
      </IconProvider>
      <Typography variant="body-s-medium">
        {!props.skeleton && props.name}
        {props.skeleton && <Skeleton />}
      </Typography>
    </div>
  );
};
