import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { useSidebar } from '../context';
import { sidebarChatClasses, skeletonNameClassName } from './class-names';

export const SidebarChatSkeleton: React.FC = () => {
  const { isOpen: sidebarOpen } = useSidebar();

  if (sidebarOpen) {
    return (
      <div className={sidebarChatClasses.root}>
        <div className={sidebarChatClasses.row}>
          <Typography
            className={skeletonNameClassName}
            variant="body-m-medium"
            component="p"
          >
            <Skeleton className={sidebarChatClasses['skeleton-icon']} />
            <Skeleton className={sidebarChatClasses['skeleton-name']} />
          </Typography>
        </div>
      </div>
    );
  }
  return (
    // eslint-disable-next-line react/button-has-type -- has no type: inside a form it submits
    <button className={sidebarChatClasses['skeleton-button']}>
      <Skeleton className={sidebarChatClasses['skeleton-icon']} />
    </button>
  );
};
