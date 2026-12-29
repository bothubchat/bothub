import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BlockScrollMatrix,
  MenuTabsMatrix,
  ScrollableTabsMatrix,
  ScrollbarMatrix,
  TabMatrix,
} from './scroll';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssScrollDashboardMeta = Meta<typeof ScrollbarMatrix>;

export type StaticCssScrollDashboardStory = StoryObj<typeof ScrollbarMatrix>;

export const Scrollbar: StaticCssScrollDashboardStory = {
  render: () => <ScrollbarMatrix />,
};

export const Tab: StaticCssScrollDashboardStory = {
  render: () => <TabMatrix />,
};

export const MenuTabs: StaticCssScrollDashboardStory = {
  render: () => <MenuTabsMatrix />,
};

export const ScrollableTabs: StaticCssScrollDashboardStory = {
  render: () => <ScrollableTabsMatrix />,
};

export const Block: StaticCssScrollDashboardStory = {
  render: () => <BlockScrollMatrix />,
};

export default {
  title: 'Static CSS/Scroll dashboard scale',
  component: ScrollbarMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssScrollDashboardMeta;
