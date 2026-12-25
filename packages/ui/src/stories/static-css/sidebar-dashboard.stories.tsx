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

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size. The client uses this scale.

export type StaticCssSidebarDashboardMeta = Meta<typeof SidebarMatrix>;

export type StaticCssSidebarDashboardStory = StoryObj<typeof SidebarMatrix>;

export const Sidebar: StaticCssSidebarDashboardStory = {
  render: () => <SidebarMatrix />,
};

export const SidebarScroll: StaticCssSidebarDashboardStory = {
  render: () => <SidebarScrollMatrix />,
};

export const ChatRows: StaticCssSidebarDashboardStory = {
  render: () => <ChatRowsMatrix />,
};

export const Groups: StaticCssSidebarDashboardStory = {
  render: () => <GroupsMatrix />,
};

export const Drag: StaticCssSidebarDashboardStory = {
  render: () => <DragMatrix />,
};

export const Menu: StaticCssSidebarDashboardStory = {
  render: () => <MenuMatrix />,
};

export const LangDropdown: StaticCssSidebarDashboardStory = {
  render: () => <LangDropdownMatrix />,
};

export const Actions: StaticCssSidebarDashboardStory = {
  render: () => <ActionsMatrix />,
};

export const UserInfo: StaticCssSidebarDashboardStory = {
  render: () => <UserInfoMatrix />,
};

export const Buttons: StaticCssSidebarDashboardStory = {
  render: () => <ButtonsMatrix />,
};

export const Parts: StaticCssSidebarDashboardStory = {
  render: () => <PartsMatrix />,
};

export const Overrides: StaticCssSidebarDashboardStory = {
  render: () => <OverridesMatrix />,
};

export const NestedTheme: StaticCssSidebarDashboardStory = {
  render: () => <NestedThemeMatrix />,
};

export default {
  title: 'Static CSS/Sidebar dashboard scale',
  component: SidebarMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssSidebarDashboardMeta;
