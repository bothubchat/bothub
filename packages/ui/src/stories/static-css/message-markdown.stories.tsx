import 'katex/dist/katex.min.css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  CodeMatrix,
  ComponentsMatrix,
  CursorMatrix,
  EdgeMatrix,
  Elements,
  ImageMatrix,
  NestedTheme,
  OverridesMatrix,
  PartsMatrix,
  ReasoningMatrix,
  SearchResultsMatrix,
} from './message-markdown';

export type StaticCssMessageMarkdownMeta = Meta<typeof EdgeMatrix>;

export type StaticCssMessageMarkdownStory = StoryObj<typeof EdgeMatrix>;

export const Assistant: StaticCssMessageMarkdownStory = {
  render: () => <Elements variant="assistant" />,
};

export const User: StaticCssMessageMarkdownStory = {
  render: () => <Elements variant="user" />,
};

export const Edges: StaticCssMessageMarkdownStory = {
  render: () => <EdgeMatrix />,
};

export const Cursor: StaticCssMessageMarkdownStory = {
  render: () => <CursorMatrix />,
};

export const Components: StaticCssMessageMarkdownStory = {
  render: () => <ComponentsMatrix />,
};

export const Parts: StaticCssMessageMarkdownStory = {
  render: () => <PartsMatrix />,
};

export const Code: StaticCssMessageMarkdownStory = {
  render: () => <CodeMatrix />,
};

export const Images: StaticCssMessageMarkdownStory = {
  render: () => <ImageMatrix />,
};

export const Reasoning: StaticCssMessageMarkdownStory = {
  render: () => <ReasoningMatrix />,
};

export const SearchResults: StaticCssMessageMarkdownStory = {
  render: () => <SearchResultsMatrix />,
};

export const Overrides: StaticCssMessageMarkdownStory = {
  render: () => <OverridesMatrix />,
};

export const NestedThemeProvider: StaticCssMessageMarkdownStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Message markdown',
  component: EdgeMatrix,
  decorators: [StoryDecorator()],
} as StaticCssMessageMarkdownMeta;
