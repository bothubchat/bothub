import React from 'react';
import { Radio, RadioProps } from '@/ui/components/radio';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import {
  getReferralRadioClassName,
  getReferralRadioContentClassName,
  referralRadioClasses as classes,
} from './class-names';

export interface ReferralRadioDefaultProps
  extends Omit<RadioProps, 'label' | 'ref'> {
  name: string;
  inputName?: string;
  skeleton?: false;
}

export interface ReferralRadioSkeletonProps {
  skeleton: true;
}

export type ReferralRadioProps = (
  | ReferralRadioDefaultProps
  | ReferralRadioSkeletonProps
) &
  React.PropsWithChildren;

/** A referral program to choose. Styled with an SCSS module. */
export const ReferralRadio: React.FC<ReferralRadioProps> = ({
  children,
  ...props
}) => {
  const isChecked = (!props.skeleton ? props.checked : false) ?? false;
  const isSkeleton = props.skeleton ?? false;

  return (
    <div className={getReferralRadioClassName(isChecked, isSkeleton)}>
      {/* The input is inside the label, in the Radio, which the rule doesn't
          see. */}
      {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label
        className={getReferralRadioContentClassName(isChecked, isSkeleton)}
      >
        <div className={classes.head}>
          <Typography variant="body-m-semibold">
            {!props.skeleton && props.name}
            {props.skeleton && <Skeleton width={300} />}
          </Typography>
          {!props.skeleton && (
            <Radio
              {...props}
              name={props.inputName}
            >
              {null}
            </Radio>
          )}
          {props.skeleton && <Radio skeleton />}
        </div>
        <div className={classes.body}>{children}</div>
      </label>
    </div>
  );
};

export * from './styled';
