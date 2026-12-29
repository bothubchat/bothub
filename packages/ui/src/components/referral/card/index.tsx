import React from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { Progress } from '@/ui/components/progress';
import { referralCardClasses as classes } from './class-names';

export interface ReferralCardPriceProps {
  className?: string;
  value?: number;
  min?: number;
  max?: number;
  fullWidth?: boolean;
  skeleton?: boolean;
  minText: string;
  maxText: string;
}

export interface ReferralCardCapsRewardProps {
  className?: string;
  value?: number;
  min?: number;
  max?: number;
  rewardText: string;
  fullWidth?: boolean;
  skeleton?: boolean;
  maxText: string;
}

export interface ReferralCardDefaultProps {
  name: string;
  aiName?: string;
  price?: ReferralCardPriceProps;
  capsReward?: ReferralCardCapsRewardProps;
  dateCreated: string;
  skeleton?: false;
}

export interface ReferralCardSkeletonProps {
  skeleton: true;
}

export type ReferralCardProps = (
  | ReferralCardDefaultProps
  | ReferralCardSkeletonProps
) & {
  className?: string;
  withdraw: React.ReactNode;
} & React.PropsWithChildren;

/** A card of a referral program. Styled with an SCSS module. */
export const ReferralCard: React.FC<ReferralCardProps> = ({
  className,
  withdraw,
  children,
  ...props
}) => (
  <div className={className ? `${classes.root} ${className}` : classes.root}>
    <div className={classes.content}>
      <div className={classes.top}>
        <div className={classes.main}>
          {!props.skeleton && props.aiName && (
            <div className={classes.ai}>
              <Typography
                variant="body-xl-semibold"
                className={classes['ai-name']}
              >
                {props.aiName}
              </Typography>
            </div>
          )}
          <div className={classes.info}>
            <Typography variant="body-m-medium">
              {!props.skeleton && props.name}
              {props.skeleton && <Skeleton width={265} />}
            </Typography>
            {!props.skeleton && props.price && (
              <div className={classes.price}>
                <Progress
                  {...props.price}
                  fullWidth
                />
                <div className={classes['price-range']}>
                  <Typography
                    variant="body-m-regular"
                    className={classes['price-range-text']}
                  >
                    {props.price.minText}
                  </Typography>
                  <Typography
                    variant="body-m-regular"
                    className={classes['price-range-text']}
                  >
                    {props.price.maxText}
                  </Typography>
                </div>
              </div>
            )}

            {!props.skeleton && props.capsReward && (
              <div className={classes.price}>
                <Typography
                  variant="body-s-regular"
                  className={classes['reward-name']}
                >
                  {props.capsReward.rewardText}
                </Typography>
                <Progress
                  {...props.capsReward}
                  fullWidth
                />
                <div className={classes['price-range']}>
                  <Typography
                    variant="body-m-regular"
                    className={classes['price-range-text']}
                  >
                    {props.capsReward.maxText}
                  </Typography>
                </div>
              </div>
            )}

            {props.skeleton && (
              <div className={classes.price}>
                <Progress
                  fullWidth
                  skeleton
                />
                <div className={classes['price-range']}>
                  <Typography
                    variant="body-m-regular"
                    className={classes['price-range-text']}
                  >
                    <Skeleton width={60} />
                  </Typography>
                  <Typography
                    variant="body-m-regular"
                    className={classes['price-range-text']}
                  >
                    <Skeleton width={60} />
                  </Typography>
                </div>
              </div>
            )}
          </div>
        </div>
        {children}
      </div>
      {props.skeleton && (
        <div className={classes.bottom}>
          <Skeleton width={330} />
        </div>
      )}
      {!props.skeleton && props.price && (
        <div className={classes.bottom}>
          {withdraw}
          <Typography
            variant="body-m-medium"
            className={classes['date-created']}
          >
            {props.dateCreated}
          </Typography>
        </div>
      )}
    </div>
  </div>
);

export * from './styled';
export * from './link';
