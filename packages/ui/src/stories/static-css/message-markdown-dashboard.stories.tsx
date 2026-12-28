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

// The same stories with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size (client).

export type StaticCssMessageMarkdownDashboardMeta = Meta<typeof EdgeMatrix>;

export type StaticCssMessageMarkdownDashboardStory = StoryObj<
  typeof EdgeMatrix
>;

export const Assistant: StaticCssMessageMarkdownDashboardStory = {
  render: () => <Elements variant="assistant" />,
};

export const User: StaticCssMessageMarkdownDashboardStory = {
  render: () => <Elements variant="user" />,
};

export const Edges: StaticCssMessageMarkdownDashboardStory = {
  render: () => <EdgeMatrix />,
};

export const Cursor: StaticCssMessageMarkdownDashboardStory = {
  render: () => <CursorMatrix />,
};

export const Components: StaticCssMessageMarkdownDashboardStory = {
  render: () => <ComponentsMatrix />,
};

export const Parts: StaticCssMessageMarkdownDashboardStory = {
  render: () => <PartsMatrix />,
};

export const Code: StaticCssMessageMarkdownDashboardStory = {
  render: () => <CodeMatrix />,
};

export const Images: StaticCssMessageMarkdownDashboardStory = {
  render: () => <ImageMatrix />,
};

export const Reasoning: StaticCssMessageMarkdownDashboardStory = {
  render: () => <ReasoningMatrix />,
};

export const SearchResults: StaticCssMessageMarkdownDashboardStory = {
  render: () => <SearchResultsMatrix />,
};

export const Overrides: StaticCssMessageMarkdownDashboardStory = {
  render: () => <OverridesMatrix />,
};

export const NestedThemeProvider: StaticCssMessageMarkdownDashboardStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Message markdown dashboard scale',
  component: EdgeMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssMessageMarkdownDashboardMeta;
