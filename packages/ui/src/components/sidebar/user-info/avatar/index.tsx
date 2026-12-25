// The CSS of Avatar first: SidebarUserInfoAvatar is an Avatar with the
// classes of this module, as it was styled(Avatar). Its module, not the
// component: a bundler keeps a bare import only of a file with side effects,
// and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/avatar/styles.module.scss';
import React from 'react';
import { Avatar, AvatarProps } from '@/ui/components/avatar';
import { useTooltip } from '@/ui/components/tooltip/context';
import { TariffPlan } from '@/ui/components/types';
import classes from './styles.module.scss';

export type SidebarUserInfoAvatarProps = Omit<
  AvatarProps & { tariffPlan?: TariffPlan },
  'ref'
>;

const premiumClassName = `${classes.root} ${classes.premium}`;

// Without a tariff the avatar has no ring.
const tariffClassNames: Partial<Record<TariffPlan, string>> = {
  FREE: `${classes.root} ${classes.free}`,
  BASIC: `${classes.root} ${classes.basic}`,
  PREMIUM: premiumClassName,
  DELUXE: premiumClassName,
  ELITE: premiumClassName,
};

/**
 * The avatar of the user with a ring in the color of the tariff, always of
 * 40px. Styled with an SCSS module.
 */
export const SidebarUserInfoAvatar: React.FC<SidebarUserInfoAvatarProps> = ({
  tariffPlan,
  className,
  ...props
}) => {
  const { handleTooltipMouseEnter, handleTooltipMouseLeave } = useTooltip();
  const tariffClassName =
    (tariffPlan && tariffClassNames[tariffPlan]) ?? classes.root;

  return (
    <Avatar
      {...props}
      className={
        className ? `${tariffClassName} ${className}` : tariffClassName
      }
      size={40}
      onMouseEnter={handleTooltipMouseEnter}
      onMouseLeave={handleTooltipMouseLeave}
    />
  );
};
