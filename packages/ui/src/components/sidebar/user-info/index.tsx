import React from 'react';
import { Typography } from '@/ui/components/typography';
import { useSidebar } from '../context';
import { sidebarUserClasses } from './class-names';

export interface SidebarUserInfoProps {
  avatar?: React.ReactNode;
  name?: string;
  caps?: string;
  updateTariff?: React.ReactNode;
  logout?: React.ReactNode;
  linkAs?: React.ElementType;
  alwaysOpen?: boolean;
  to?: string;
  onClick?: React.MouseEventHandler;
}

/**
 * The user at the bottom of the sidebar: the avatar alone in the collapsed
 * one, unless `alwaysOpen`. Styled with an SCSS module.
 */
export const SidebarUser: React.FC<SidebarUserInfoProps> = ({
  avatar,
  name,
  caps,
  updateTariff,
  logout,
  linkAs,
  alwaysOpen,
  to,
  onClick,
}) => {
  const { isOpen } = useSidebar();
  // The link around the user (or the avatar alone), without `linkAs` a div.
  const LinkComponent = (linkAs ?? 'div') as React.ElementType;

  if (!alwaysOpen && !isOpen) {
    return (
      <LinkComponent
        className={sidebarUserClasses['box-avatar']}
        to={to}
      >
        {avatar}
      </LinkComponent>
    );
  }

  return (
    <div className={sidebarUserClasses.root}>
      <div className={sidebarUserClasses.box}>
        <LinkComponent
          className={sidebarUserClasses.info}
          to={to}
          onClick={onClick}
        >
          <div className={sidebarUserClasses['avatar-box']}>{avatar}</div>
          <div className={sidebarUserClasses['text-box']}>
            <Typography
              className={sidebarUserClasses.name}
              variant="body-m-semibold"
            >
              {name}
            </Typography>
            <Typography
              className={sidebarUserClasses.caps}
              variant="body-m-medium"
            >
              {caps}
            </Typography>
          </div>
        </LinkComponent>
        {logout}
      </div>
      {updateTariff}
    </div>
  );
};

export * from './styled';
export * from './avatar';
export * from './skeleton';
