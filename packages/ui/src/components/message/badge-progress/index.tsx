import React from 'react';
import { useMessage } from '../context';
import { BadgeProgress, BadgeProgressColor } from '@/ui/components/badge';

export type MessageBadgeProgressProps = React.ComponentProps<
  typeof BadgeProgress
>;

export const MessageBadgeProgress: React.FC<MessageBadgeProgressProps> = ({
  ...props
}) => {
  const { variant, color } = useMessage();

  let badgeColor: BadgeProgressColor;
  switch (color) {
    case 'default':
      switch (variant) {
        case 'user':
          badgeColor = 'white-blue';
          break;
        case 'assistant':
          badgeColor = 'primary';
          break;
      }
      break;
    case 'green':
      badgeColor = 'white-green';
      break;
    case 'purple':
      badgeColor = 'white-purple';
      break;
    default:
      badgeColor = color;
      break;
  }

  return (
    <BadgeProgress
      {...props}
      color={badgeColor}
    />
  );
};
