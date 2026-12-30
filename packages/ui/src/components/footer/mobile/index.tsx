import React, { useMemo } from 'react';
import { ChatsIcon } from '@/ui/icons/chats';
import { MenuIcon } from '@/ui/icons/menu';
import { SettingsIcon } from '@/ui/icons/settings';
import { AddChatIcon } from '@/ui/icons/add-chat';
import { useTheme } from '@/ui/theme';
import { SidebarUserInfoAvatar } from '@/ui/components/sidebar';
import { TariffPlan } from '@/ui/components/types';
import { isBright } from '@/ui/utils';
import classes from './styles.module.scss';

export type FooterMobileButtonClickHandler = () => unknown;

export type FooterMobileButtonActiveProp = 'menu' | 'chats' | 'settings' | null;

export interface FooterMobileProps {
  isPreset?: boolean;
  src?: string;
  tariffPlan?: TariffPlan;
  activeButton?: FooterMobileButtonActiveProp;
  onMenuClick: FooterMobileButtonClickHandler;
  onChatsClick: FooterMobileButtonClickHandler;
  onAddChatClick: FooterMobileButtonClickHandler;
  onSettingsClick: FooterMobileButtonClickHandler;
  onUserClick: FooterMobileButtonClickHandler;
}

export const FooterMobile: React.FC<FooterMobileProps> = React.memo(
  ({
    isPreset,
    src,
    tariffPlan,
    activeButton,
    onMenuClick,
    onChatsClick,
    onAddChatClick,
    onSettingsClick,
    onUserClick,
  }) => {
    const theme = useTheme();

    const inactiveFill = useMemo(() => {
      if (isBright(theme.colors.grayScale.gray4)) {
        return theme.default.colors.base.black;
      }
      return theme.colors.base.white;
    }, [theme]);

    return (
      <div
        className={
          isPreset ? `${classes.root} ${classes.preset}` : classes.root
        }
      >
        {/* eslint-disable-next-line react/button-has-type -- no type: a submit button in a form */}
        <button
          className={classes.button}
          onClick={onMenuClick}
        >
          <MenuIcon
            fill={
              activeButton === 'menu'
                ? theme.colors.accent.primary
                : inactiveFill
            }
          />
        </button>
        {/* eslint-disable-next-line react/button-has-type -- no type: a submit button in a form */}
        <button
          className={classes.button}
          onClick={onChatsClick}
        >
          <ChatsIcon
            fill={
              activeButton === 'chats'
                ? theme.colors.accent.primary
                : inactiveFill
            }
          />
        </button>
        {/* eslint-disable-next-line react/button-has-type -- no type: a submit button in a form */}
        <button
          className={`${classes.button} ${classes['new-chat-button']}`}
          onClick={onAddChatClick}
        >
          <AddChatIcon />
        </button>
        {/* eslint-disable-next-line react/button-has-type -- no type: a submit button in a form */}
        <button
          className={classes.button}
          onClick={onSettingsClick}
        >
          <SettingsIcon
            fill={
              activeButton === 'settings'
                ? theme.colors.accent.primary
                : inactiveFill
            }
          />
        </button>
        <SidebarUserInfoAvatar
          onClick={onUserClick}
          size={48}
          src={src}
          tariffPlan={tariffPlan}
        />
      </div>
    );
  },
);
