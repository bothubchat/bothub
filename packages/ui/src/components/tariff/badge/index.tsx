import React, { useCallback } from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { useTooltip } from '@/ui/components/tooltip/context';
import { clientHandlers } from '@/ui/utils/server-context';
import { UserTariff } from './types';
import {
  getUserTariffBadgeClassName,
  userTariffBadgeClasses,
} from './class-names';

export interface UserTariffBadgeProps
  extends Omit<React.ComponentProps<'div'>, 'children'> {
  skeleton?: boolean;
  tariff?: UserTariff;
}

/** The tariff of a user. Styled with an SCSS module. */
export const UserTariffBadge: React.FC<UserTariffBadgeProps> = ({
  skeleton = false,
  tariff,
  className,
  ...props
}) => {
  const { handleTooltipMouseEnter, handleTooltipMouseLeave } = useTooltip();

  const { onMouseEnter, onMouseLeave } = props;
  const handleMouseEnter = useCallback<React.MouseEventHandler<HTMLDivElement>>(
    (event) => {
      onMouseEnter?.(event);
      handleTooltipMouseEnter(event);
    },
    [onMouseEnter, handleTooltipMouseEnter],
  );
  const handleMouseLeave = useCallback<React.MouseEventHandler<HTMLDivElement>>(
    (event) => {
      onMouseLeave?.(event);
      handleTooltipMouseLeave(event);
    },
    [onMouseLeave, handleTooltipMouseLeave],
  );

  const classNames = getUserTariffBadgeClassName(skeleton, tariff);

  return (
    <div
      {...props}
      className={className ? `${classNames} ${className}` : classNames}
      {...clientHandlers({
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
      })}
    >
      {skeleton && (
        <Skeleton
          width={60}
          height={12}
          className={userTariffBadgeClasses.placeholder}
        />
      )}
      {(!skeleton || !tariff) && (
        <Typography
          variant="body-m-medium"
          className={userTariffBadgeClasses.text}
        >
          {tariff?.toLowerCase()}
        </Typography>
      )}
    </div>
  );
};

export * from './types';
