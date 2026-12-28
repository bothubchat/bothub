import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  InputFilesMatrix,
  InputFilesMenu,
  InputFilesMenuNested,
  InputFocus,
  InputMatrix,
  InputOverrides,
  InputStatesMatrix,
  InputThemes,
  InputVoiceMatrix,
  PausedSvgAnimations,
  ThemeButtonMatrix,
  ThemeButtonTooltips,
  ThemeCardsMatrix,
  ThemePreviewMatrix,
  ThemeSchemesMatrix,
  ThemeSchemesStatesMatrix,
  ThemeSwitcherMatrix,
} from './composer';

// The same stories with the `dashboard` scale of BothubStyleSheetManager, the
// one client uses: other scales and no minimum font size.

export type StaticCssComposerDashboardMeta = Meta<typeof InputMatrix>;

export type StaticCssComposerDashboardStory = StoryObj<typeof InputMatrix>;

export const Input: StaticCssComposerDashboardStory = {
  render: () => <InputMatrix />,
};

export const InputFocused: StaticCssComposerDashboardStory = {
  render: () => <InputFocus />,
};

export const InputStates: StaticCssComposerDashboardStory = {
  render: () => <InputStatesMatrix />,
};

export const InputFiles: StaticCssComposerDashboardStory = {
  render: () => <InputFilesMatrix />,
};

export const InputFilesMenuOpen: StaticCssComposerDashboardStory = {
  render: () => <InputFilesMenu />,
};

export const InputFilesMenuInNestedTheme: StaticCssComposerDashboardStory = {
  render: () => <InputFilesMenuNested />,
};

export const InputVoice: StaticCssComposerDashboardStory = {
  render: () => <InputVoiceMatrix />,
};

export const InputStyledOverrides: StaticCssComposerDashboardStory = {
  render: () => <InputOverrides />,
};

export const InputInThemes: StaticCssComposerDashboardStory = {
  render: () => <InputThemes />,
};

export const ThemeSwitcher: StaticCssComposerDashboardStory = {
  render: () => <ThemeSwitcherMatrix />,
};

export const ThemeCards: StaticCssComposerDashboardStory = {
  render: () => <ThemeCardsMatrix />,
};

export const ThemeSchemes: StaticCssComposerDashboardStory = {
  render: () => <ThemeSchemesMatrix />,
};

export const ThemeSchemesStates: StaticCssComposerDashboardStory = {
  render: () => <ThemeSchemesStatesMatrix />,
};

export const ThemeButton: StaticCssComposerDashboardStory = {
  render: () => <ThemeButtonMatrix />,
};

export const ThemeButtonEditTooltip: StaticCssComposerDashboardStory = {
  render: () => <ThemeButtonTooltips action="edit" />,
};

export const ThemeButtonDeleteTooltip: StaticCssComposerDashboardStory = {
  render: () => <ThemeButtonTooltips action="delete" />,
};

export const ThemePreview: StaticCssComposerDashboardStory = {
  render: () => <ThemePreviewMatrix />,
};

export default {
  title: 'Static CSS/Composer dashboard scale',
  component: InputMatrix,
  decorators: [
    (Story) => (
      <>
        <PausedSvgAnimations />
        <Story />
      </>
    ),
    StoryDecorator({ scale: 'dashboard' }),
  ],
} as StaticCssComposerDashboardMeta;
