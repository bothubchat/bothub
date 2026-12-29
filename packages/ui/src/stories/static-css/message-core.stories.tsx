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

export type StaticCssMessageCoreMeta = Meta<typeof MessageMatrix>;

export type StaticCssMessageCoreStory = StoryObj<typeof MessageMatrix>;

export const MessageUser: StaticCssMessageCoreStory = {
  render: () => <MessageMatrix variant="user" />,
};

export const MessageAssistant: StaticCssMessageCoreStory = {
  render: () => <MessageMatrix variant="assistant" />,
};

export const Colors: StaticCssMessageCoreStory = {
  render: () => <ColorMatrix />,
};

export const Scrolled: StaticCssMessageCoreStory = {
  render: () => <ScrolledMatrix />,
};

export const Actions: StaticCssMessageCoreStory = {
  render: () => <ActionsMatrix />,
};

export const ActionStates: StaticCssMessageCoreStory = {
  render: () => <ActionStatesMatrix />,
};

export const Menu: StaticCssMessageCoreStory = {
  render: () => <MenuStory index={0} />,
};

export const MenuUser: StaticCssMessageCoreStory = {
  render: () => <MenuStory index={1} />,
};

export const MenuHiddenActions: StaticCssMessageCoreStory = {
  render: () => <MenuStory index={2} />,
};

export const MenuUserHiddenActions: StaticCssMessageCoreStory = {
  render: () => <MenuStory index={3} />,
};

export const MenuHiddenActionsOnly: StaticCssMessageCoreStory = {
  render: () => <MenuStory index={4} />,
};

export const MenuHover: StaticCssMessageCoreStory = {
  render: () => (
    <MenuStory
      index={2}
      state="hover"
    />
  ),
};

export const MenuFocusVisible: StaticCssMessageCoreStory = {
  render: () => (
    <MenuStory
      index={2}
      state="focus-visible"
    />
  ),
};

export const MenuActive: StaticCssMessageCoreStory = {
  render: () => (
    <MenuStory
      index={2}
      state="active"
    />
  ),
};

export const MenuInverted: StaticCssMessageCoreStory = {
  render: () => <InvertedMenus />,
};

export const Buttons: StaticCssMessageCoreStory = {
  render: () => <ButtonsMatrix />,
};

export const ImageArrows: StaticCssMessageCoreStory = {
  render: () => <ImageArrowsMatrix />,
};

export const Parts: StaticCssMessageCoreStory = {
  render: () => <PartsMatrix />,
};

export const List: StaticCssMessageCoreStory = {
  render: () => <MessagesMatrix />,
};

export const Overrides: StaticCssMessageCoreStory = {
  render: () => <OverridesMatrix />,
};

export const Themes: StaticCssMessageCoreStory = {
  render: () => <ThemesMatrix />,
};

export const MenuNestedTheme: StaticCssMessageCoreStory = {
  render: () => <NestedThemeMenu />,
};

export default {
  title: 'Static CSS/Message core',
  component: MessageMatrix,
  decorators: [
    (Story) => (
      <WhenFontsLoaded>
        <PausedSvgAnimations />
        <Story />
      </WhenFontsLoaded>
    ),
    StoryDecorator(),
  ],
} as StaticCssMessageCoreMeta;
