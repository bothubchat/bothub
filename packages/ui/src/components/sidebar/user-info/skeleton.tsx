import React from 'react';
import { useSidebar } from '../context';
import { Skeleton } from '@/ui/components/skeleton';
import { Button } from '@/ui/components/button';
import { LogoutIcon } from '@/ui/icons';
import { Typography } from '@/ui/components/typography';
import { sidebarIconColors } from '../icon-colors';
import { sidebarUserClasses } from './class-names';

const avatarSkeleton = (
  <Skeleton
    className={sidebarUserClasses['avatar-skeleton']}
    variant="circular"
    width={40}
    height={40}
  />
);

export const SidebarUserSkeleton: React.FC = () => {
  const { isOpen } = useSidebar();

  if (!isOpen) {
    return avatarSkeleton;
  }

  return (
    <div className={sidebarUserClasses.root}>
      <div className={sidebarUserClasses.box}>
        <div className={sidebarUserClasses.info}>
          <div className={sidebarUserClasses['avatar-box']}>
            {avatarSkeleton}
          </div>
          <div className={sidebarUserClasses['text-box']}>
            <Typography
              className={sidebarUserClasses.name}
              variant="body-m-semibold"
            >
              <Skeleton
                width={100}
                height={20}
              />
            </Typography>
            <Typography
              className={sidebarUserClasses.caps}
              variant="body-m-medium"
            >
              <Skeleton
                width={150}
                height={20}
              />
            </Typography>
          </div>
        </div>
        <Button
          disabled
          variant="text"
        >
          <LogoutIcon
            fill={sidebarIconColors.gray1}
            size={18}
          />
        </Button>
      </div>
      <Button disabled>
        <Typography variant="button-sm">
          <Skeleton />
        </Typography>
      </Button>
    </div>
  );
};
