import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import { AvatarMatrix, IconMatrix, ImageMatrix } from './media';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// the sizes Icon, Avatar and Image set inline are scaled too.

export type StaticCssMediaDashboardMeta = Meta<typeof IconMatrix>;

export type StaticCssMediaDashboardStory = StoryObj<typeof IconMatrix>;

export const Icon: StaticCssMediaDashboardStory = {
  render: () => <IconMatrix />,
};

export const Avatar: StaticCssMediaDashboardStory = {
  render: () => <AvatarMatrix />,
};

export const Image: StaticCssMediaDashboardStory = {
  render: () => <ImageMatrix />,
};

export default {
  title: 'Static CSS/Media dashboard scale',
  component: IconMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssMediaDashboardMeta;
