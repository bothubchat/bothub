import React from 'react';
import { referralsClasses as classes } from './class-names';

export interface ReferralsProps extends React.PropsWithChildren {
  className?: string;
  create?: React.ReactNode;
  empty?: React.ReactNode;
}

/** The list of the referral programs. Styled with an SCSS module. */
export const Referrals: React.FC<ReferralsProps> = ({
  className,
  create,
  empty,
  children,
}) => (
  <div className={className ? `${classes.root} ${className}` : classes.root}>
    {React.Children.toArray(children).length === 0 && empty}
    {React.Children.toArray(children).length !== 0 && (
      <div className={classes.list}>{children}</div>
    )}
    <div className={classes.buttons}>{create}</div>
  </div>
);

export * from './styled';
