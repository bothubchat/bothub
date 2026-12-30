import { Avatar } from '@/ui/components/avatar';
import { Typography } from '@/ui/components/typography';
import { Badge } from '@/ui/components/badge';
import { part } from '@/ui/utils/part';
import { imageFullScreenClasses as classes } from './class-names';

/** The `author` of ImageFullScreen: an avatar, a name and a tag. */
export const ImageFullScreenAuthor = part('div')({
  className: classes.author,
});

export const ImageFullScreenAuthorAvatar = part(Avatar)({ size: 30 });

export const ImageFullScreenAuthorName = part(Typography)({
  variant: 'body-m-medium',
  className: classes['author-name'],
});

export const ImageFullScreenAuthorTag = part(Badge)({ variant: 'info' });

/** The `toolbar` of ImageFullScreen. */
export const ImageFullScreenToolbar = part('div')({});
