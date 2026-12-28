import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  ActionStatesMatrix,
  ActionsMatrix,
  ButtonsMatrix,
  ColorMatrix,
  ImageArrowsMatrix,
  InvertedMenus,
  MenuStory,
  MessageMatrix,
  MessagesMatrix,
  NestedThemeMenu,
  OverridesMatrix,
  PartsMatrix,
  PausedSvgAnimations,
  ScrolledMatrix,
  ThemesMatrix,
  WhenFontsLoaded,
} from './message-core';

// The same stories with the `dashboard` scale of BothubStyleSheetManager (the
// client app): other scales and no minimum font size.

export type StaticCssMessageCoreDashboardMeta = Meta<typeof MessageMatrix>;

export type StaticCssMessageCoreDashboardStory = StoryObj<typeof MessageMatrix>;

export const MessageUser: StaticCssMessageCoreDashboardStory = {
  render: () => <MessageMatrix variant="user" />,
};

export const MessageAssistant: StaticCssMessageCoreDashboardStory = {
  render: () => <MessageMatrix variant="assistant" />,
};

export const Colors: StaticCssMessageCoreDashboardStory = {
  render: () => <ColorMatrix />,
};

export const Scrolled: StaticCssMessageCoreDashboardStory = {
  render: () => <ScrolledMatrix />,
};

export const Actions: StaticCssMessageCoreDashboardStory = {
  render: () => <ActionsMatrix />,
};

export const ActionStates: StaticCssMessageCoreDashboardStory = {
  render: () => <ActionStatesMatrix />,
};

export const Menu: StaticCssMessageCoreDashboardStory = {
  render: () => <MenuStory index={0} />,
};

export const MenuUser: StaticCssMessageCoreDashboardStory = {
  render: () => <MenuStory index={1} />,
};

export const MenuHiddenActions: StaticCssMessageCoreDashboardStory = {
  render: () => <MenuStory index={2} />,
};

export const MenuUserHiddenActions: StaticCssMessageCoreDashboardStory = {
  render: () => <MenuStory index={3} />,
};

export const MenuHiddenActionsOnly: StaticCssMessageCoreDashboardStory = {
  render: () => <MenuStory index={4} />,
};

export const MenuHover: StaticCssMessageCoreDashboardStory = {
  render: () => (
    <MenuStory
      index={2}
      state="hover"
    />
  ),
};

export const MenuFocusVisible: StaticCssMessageCoreDashboardStory = {
  render: () => (
    <MenuStory
      index={2}
      state="focus-visible"
    />
  ),
};

export const MenuActive: StaticCssMessageCoreDashboardStory = {
  render: () => (
    <MenuStory
      index={2}
      state="active"
    />
  ),
};

export const MenuInverted: StaticCssMessageCoreDashboardStory = {
  render: () => <InvertedMenus />,
};

export const Buttons: StaticCssMessageCoreDashboardStory = {
  render: () => <ButtonsMatrix />,
};

export const ImageArrows: StaticCssMessageCoreDashboardStory = {
  render: () => <ImageArrowsMatrix />,
};

export const Parts: StaticCssMessageCoreDashboardStory = {
  render: () => <PartsMatrix />,
};

export const List: StaticCssMessageCoreDashboardStory = {
  render: () => <MessagesMatrix />,
};

export const Overrides: StaticCssMessageCoreDashboardStory = {
  render: () => <OverridesMatrix />,
};

export const Themes: StaticCssMessageCoreDashboardStory = {
  render: () => <ThemesMatrix />,
};

export const MenuNestedTheme: StaticCssMessageCoreDashboardStory = {
  render: () => <NestedThemeMenu />,
};

export default {
  title: 'Static CSS/Message core dashboard scale',
  component: MessageMatrix,
  decorators: [
    (Story) => (
      <WhenFontsLoaded>
        <PausedSvgAnimations />
        <Story />
      </WhenFontsLoaded>
    ),
    StoryDecorator({ scale: 'dashboard' }),
  ],
} as StaticCssMessageCoreDashboardMeta;
