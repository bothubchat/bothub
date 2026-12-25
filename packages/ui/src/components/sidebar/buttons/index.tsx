import { styled } from 'styled-components';
import { TrashIcon } from '@/ui/icons/trash';
import { AddChatIcon } from '@/ui/icons/add-chat';
import { AddGroupIcon } from '@/ui/icons/add-group';
import { ManageChatIcon } from '@/ui/icons/manage-chat';
import { SearchSimpleIcon } from '@/ui/icons/search-simple';
import { Button, ButtonVariant } from '@/ui/components/button';
import {
  getAddGroupButtonClassName,
  getEditButtonClassName,
  getSearchButtonClassName,
  getSidebarButtonsClassName,
  sidebarButtonsClasses,
} from './class-names';

// The buttons an app puts into the `buttons` of a Sidebar. Thin styled
// wrappers that add the classes of `styles.module.scss` and no rules of their
// own: their component id is their class, so `${SidebarEditButton}` in a
// styled component selects the button. Called without a template literal, so
// that babel-plugin-styled-components doesn't replace the ids.

export interface SidebarButtonsStyledProps {
  $open: boolean;
}

export const SidebarButtonsStyled = styled.div
  .attrs<SidebarButtonsStyledProps>(({ $open }) => ({
    className: getSidebarButtonsClassName($open),
  }))
  .withConfig({ componentId: sidebarButtonsClasses.root })({});

export const SidebarDeleteButton = styled(Button)
  .attrs({
    fullWidth: true,
    startIcon: <TrashIcon />,
    className: sidebarButtonsClasses['delete-button'],
  })
  .withConfig({ componentId: sidebarButtonsClasses['delete-button'] })({});

export const SidebarCreateChatButton = styled(Button)
  .attrs({
    children: <AddChatIcon />,
    className: sidebarButtonsClasses['create-chat-button'],
  })
  .withConfig({
    componentId: sidebarButtonsClasses['create-chat-button'],
  })<React.HTMLAttributes<HTMLButtonElement>>({});

const addGroupIcon = <AddGroupIcon />;

export const SidebarAddGroupButton = styled(Button)
  .attrs<{ variant: ButtonVariant }>(({ variant }) => ({
    children: addGroupIcon,
    className: getAddGroupButtonClassName(variant),
  }))
  .withConfig({ componentId: sidebarButtonsClasses['add-group-button'] })({});

const manageChatIcon = <ManageChatIcon />;

export const SidebarEditButton = styled(Button)
  .attrs<{ variant: ButtonVariant }>(({ variant }) => ({
    children: manageChatIcon,
    className: getEditButtonClassName(variant),
  }))
  .withConfig({ componentId: sidebarButtonsClasses['edit-button'] })({});

const searchIcon = <SearchSimpleIcon size={16} />;

export const SidebarSearchButton = styled(Button)
  .attrs<{ variant: ButtonVariant }>(({ variant }) => ({
    children: searchIcon,
    className: getSearchButtonClassName(variant),
  }))
  .withConfig({ componentId: sidebarButtonsClasses['search-button'] })({});

export const SidebarSortButton = styled(Button)
  .attrs({ className: sidebarButtonsClasses['sort-button'] })
  .withConfig({ componentId: sidebarButtonsClasses['sort-button'] })({});
