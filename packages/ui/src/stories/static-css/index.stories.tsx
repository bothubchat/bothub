import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BadgeMatrix,
  DividerMatrix,
  NestedTheme,
  Overrides,
  SkeletonMatrix,
  TypographyMatrix,
} from '.';

export type StaticCssMeta = Meta<typeof TypographyMatrix>;

export type StaticCssStory = StoryObj<typeof TypographyMatrix>;

export const Typography: StaticCssStory = {
  render: () => <TypographyMatrix />,
};

export const Badge: StaticCssStory = {
  render: () => <BadgeMatrix />,
};

export const Skeleton: StaticCssStory = {
  render: () => <SkeletonMatrix />,
};

export const Divider: StaticCssStory = {
  render: () => <DividerMatrix />,
};

export const StyledOverrides: StaticCssStory = {
  render: () => <Overrides />,
};

export const NestedThemeProvider: StaticCssStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Components',
  component: TypographyMatrix,
  decorators: [StoryDecorator()],
} as StaticCssMeta;
