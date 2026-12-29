import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  ChipMatrix,
  DateBadgeMatrix,
  LoaderMatrix,
  ProgressMatrix,
} from './feedback';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssFeedbackDashboardMeta = Meta<typeof LoaderMatrix>;

export type StaticCssFeedbackDashboardStory = StoryObj<typeof LoaderMatrix>;

export const Loader: StaticCssFeedbackDashboardStory = {
  render: () => <LoaderMatrix />,
};

export const Progress: StaticCssFeedbackDashboardStory = {
  render: () => <ProgressMatrix />,
};

export const DateBadge: StaticCssFeedbackDashboardStory = {
  render: () => <DateBadgeMatrix />,
};

export const Chip: StaticCssFeedbackDashboardStory = {
  render: () => <ChipMatrix />,
};

export default {
  title: 'Static CSS/Feedback dashboard scale',
  component: LoaderMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssFeedbackDashboardMeta;
