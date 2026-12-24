import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import { BlockMatrix, ContainerMatrix, SectionMatrix } from './layout';

// Block and Section with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssLayoutDashboardMeta = Meta<typeof BlockMatrix>;

export type StaticCssLayoutDashboardStory = StoryObj<typeof BlockMatrix>;

export const Block: StaticCssLayoutDashboardStory = {
  render: () => <BlockMatrix />,
};

export const Section: StaticCssLayoutDashboardStory = {
  render: () => <SectionMatrix />,
};

export const Container: StaticCssLayoutDashboardStory = {
  render: () => <ContainerMatrix />,
};

export default {
  title: 'Static CSS/Layout dashboard scale',
  component: BlockMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssLayoutDashboardMeta;
