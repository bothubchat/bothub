import { PropsWithChildren } from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { sidebarGroupClasses, skeletonListClassName } from './class-names';
import { useSidebar } from '../context';

export const SidebarGroupSkeleton: React.FC<PropsWithChildren> = ({
  children,
}) => {
  const { isOpen: sidebarOpen } = useSidebar();

  if (!sidebarOpen) {
    return (
      <div className={sidebarGroupClasses.root}>
        {/* eslint-disable-next-line react/button-has-type -- has no type: inside a form it submits */}
        <button className={sidebarGroupClasses.button}>
          <Skeleton className={sidebarGroupClasses['skeleton-icon']} />
        </button>
      </div>
    );
  }
  return (
    <div className={sidebarGroupClasses.root}>
      <Typography
        className={sidebarGroupClasses.skeleton}
        component="div"
        variant="body-l-medium"
      >
        <Skeleton className={sidebarGroupClasses['skeleton-icon']} />
        <Skeleton className={sidebarGroupClasses['skeleton-name']} />
      </Typography>
      {!!children && <div className={skeletonListClassName}>{children}</div>}
    </div>
  );
};
