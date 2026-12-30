import { Avatar } from '@/ui/components/avatar';
import { Badge } from '@/ui/components/badge';
import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { MESSAGE_AVATAR_SIZE, messageClasses as classes } from './class-names';

/** The `tags` of a message: a list of MessageTag. */
export const MessageTags = part('div')({});

export const MessageTag = part(Badge)({});

/** The avatar of a message: Message renders one around its `avatar` too. */
export const MessageAvatar = part(Avatar)({
  size: MESSAGE_AVATAR_SIZE,
  className: classes.avatar,
});

/** The text of the `transaction` of a message: what it cost. */
export const MessageTransaction = part(Typography)({
  variant: 'body-m-regular',
  className: classes.transaction,
});
