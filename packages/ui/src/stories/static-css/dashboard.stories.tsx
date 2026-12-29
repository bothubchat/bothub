import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import { BadgeMatrix, SkeletonMatrix, TypographyMatrix } from '.';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssDashboardMeta = Meta<typeof TypographyMatrix>;

export type StaticCssDashboardStory = StoryObj<typeof TypographyMatrix>;

export const Typography: StaticCssDashboardStory = {
  render: () => <TypographyMatrix />,
};

export const Badge: StaticCssDashboardStory = {
  render: () => <BadgeMatrix />,
};

export const Skeleton: StaticCssDashboardStory = {
  render: () => <SkeletonMatrix />,
};

export default {
  title: 'Static CSS/Dashboard scale',
  component: TypographyMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssDashboardMeta;
