import { Avatar } from '@/ui/components/avatar';
import { part } from '@/ui/utils/part';
import { headerUserInfoClasses } from './class-names';

/** The avatar of a HeaderUserInfo: an Avatar of 32px. */
export const HeaderUserInfoAvatar = part(Avatar)({ size: 32 });

/** The list of HeaderUserInfoItem in a HeaderUserInfo. */
export const HeaderUserInfoList = part('div')({
  className: headerUserInfoClasses.list,
});
