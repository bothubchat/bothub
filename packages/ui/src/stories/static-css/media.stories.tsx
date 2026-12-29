import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import { AvatarMatrix, IconMatrix, ImageMatrix } from './media';

export type StaticCssMediaMeta = Meta<typeof IconMatrix>;

export type StaticCssMediaStory = StoryObj<typeof IconMatrix>;

export const Icon: StaticCssMediaStory = {
  render: () => <IconMatrix />,
};

export const Avatar: StaticCssMediaStory = {
  render: () => <AvatarMatrix />,
};

export const Image: StaticCssMediaStory = {
  render: () => <ImageMatrix />,
};

export default {
  title: 'Static CSS/Media',
  component: IconMatrix,
  decorators: [StoryDecorator()],
} as StaticCssMediaMeta;
