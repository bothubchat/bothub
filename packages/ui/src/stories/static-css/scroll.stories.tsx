import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BlockScrollMatrix,
  MenuTabsMatrix,
  ScrollableTabsMatrix,
  ScrollbarMatrix,
  TabMatrix,
} from './scroll';

export type StaticCssScrollMeta = Meta<typeof ScrollbarMatrix>;

export type StaticCssScrollStory = StoryObj<typeof ScrollbarMatrix>;

export const Scrollbar: StaticCssScrollStory = {
  render: () => <ScrollbarMatrix />,
};

export const Tab: StaticCssScrollStory = {
  render: () => <TabMatrix />,
};

export const MenuTabs: StaticCssScrollStory = {
  render: () => <MenuTabsMatrix />,
};

export const ScrollableTabs: StaticCssScrollStory = {
  render: () => <ScrollableTabsMatrix />,
};

export const Block: StaticCssScrollStory = {
  render: () => <BlockScrollMatrix />,
};

export default {
  title: 'Static CSS/Scroll',
  component: ScrollbarMatrix,
  decorators: [StoryDecorator()],
} as StaticCssScrollMeta;
