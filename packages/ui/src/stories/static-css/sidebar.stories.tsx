import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  ActionsMatrix,
  ButtonsMatrix,
  ChatRowsMatrix,
  DragMatrix,
  GroupsMatrix,
  LangDropdownMatrix,
  MenuMatrix,
  NestedThemeMatrix,
  OverridesMatrix,
  PartsMatrix,
  SidebarMatrix,
  SidebarScrollMatrix,
  UserInfoMatrix,
} from './sidebar';

export type StaticCssSidebarMeta = Meta<typeof SidebarMatrix>;

export type StaticCssSidebarStory = StoryObj<typeof SidebarMatrix>;

export const Sidebar: StaticCssSidebarStory = {
  render: () => <SidebarMatrix />,
};

export const SidebarScroll: StaticCssSidebarStory = {
  render: () => <SidebarScrollMatrix />,
};

export const ChatRows: StaticCssSidebarStory = {
  render: () => <ChatRowsMatrix />,
};

export const Groups: StaticCssSidebarStory = {
  render: () => <GroupsMatrix />,
};

export const Drag: StaticCssSidebarStory = {
  render: () => <DragMatrix />,
};

export const Menu: StaticCssSidebarStory = {
  render: () => <MenuMatrix />,
};

export const LangDropdown: StaticCssSidebarStory = {
  render: () => <LangDropdownMatrix />,
};

export const Actions: StaticCssSidebarStory = {
  render: () => <ActionsMatrix />,
};

export const UserInfo: StaticCssSidebarStory = {
  render: () => <UserInfoMatrix />,
};

export const Buttons: StaticCssSidebarStory = {
  render: () => <ButtonsMatrix />,
};

export const Parts: StaticCssSidebarStory = {
  render: () => <PartsMatrix />,
};

export const Overrides: StaticCssSidebarStory = {
  render: () => <OverridesMatrix />,
};

export const NestedTheme: StaticCssSidebarStory = {
  render: () => <NestedThemeMatrix />,
};

export default {
  title: 'Static CSS/Sidebar',
  component: SidebarMatrix,
  decorators: [StoryDecorator()],
} as StaticCssSidebarMeta;
