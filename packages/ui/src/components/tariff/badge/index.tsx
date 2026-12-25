import React, { useCallback } from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { useTooltip } from '@/ui/components/tooltip/context';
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

// What a styled() wrapper passes on besides the div props: with
// `forwardedAs` it picks the element as `as`, like it did when the badge
// rendered a styled component; `theme` never reached the DOM.
type UserTariffBadgeRootProps = Omit<
  React.ComponentProps<'div'>,
  'children'
> & {
  as?: React.ElementType;
  theme?: unknown;
};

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

  const { as: Component = 'div', ...elementProps }: UserTariffBadgeRootProps =
    props;
  delete elementProps.theme;
  const classNames = getUserTariffBadgeClassName(skeleton, tariff);

  return (
    <Component
      {...elementProps}
      className={className ? `${classNames} ${className}` : classNames}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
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
    </Component>
  );
};

export * from './types';
export * from './styled';
