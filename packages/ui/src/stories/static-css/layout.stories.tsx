import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BackgroundMatrix,
  BlockMatrix,
  ContainerMatrix,
  FormMatrix,
  MainMatrix,
  NestedTheme,
  SectionMatrix,
} from './layout';

export type StaticCssLayoutMeta = Meta<typeof BlockMatrix>;

export type StaticCssLayoutStory = StoryObj<typeof BlockMatrix>;

export const Container: StaticCssLayoutStory = {
  render: () => <ContainerMatrix />,
};

export const Section: StaticCssLayoutStory = {
  render: () => <SectionMatrix />,
};

export const Block: StaticCssLayoutStory = {
  render: () => <BlockMatrix />,
};

export const Background: StaticCssLayoutStory = {
  render: () => <BackgroundMatrix />,
};

export const Main: StaticCssLayoutStory = {
  render: () => <MainMatrix />,
};

export const Form: StaticCssLayoutStory = {
  render: () => <FormMatrix />,
};

export const NestedThemeProvider: StaticCssLayoutStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Layout',
  component: BlockMatrix,
  decorators: [StoryDecorator()],
} as StaticCssLayoutMeta;
