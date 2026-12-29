import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  ChipMatrix,
  DateBadgeMatrix,
  LoaderMatrix,
  NestedTheme,
  ProgressMatrix,
} from './feedback';

export type StaticCssFeedbackMeta = Meta<typeof LoaderMatrix>;

export type StaticCssFeedbackStory = StoryObj<typeof LoaderMatrix>;

export const Loader: StaticCssFeedbackStory = {
  render: () => <LoaderMatrix />,
};

export const Progress: StaticCssFeedbackStory = {
  render: () => <ProgressMatrix />,
};

export const DateBadge: StaticCssFeedbackStory = {
  render: () => <DateBadgeMatrix />,
};

export const Chip: StaticCssFeedbackStory = {
  render: () => <ChipMatrix />,
};

export const NestedThemeProvider: StaticCssFeedbackStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Feedback',
  component: LoaderMatrix,
  decorators: [StoryDecorator()],
} as StaticCssFeedbackMeta;
