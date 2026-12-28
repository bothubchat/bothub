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

export type StaticCssComposerMeta = Meta<typeof InputMatrix>;

export type StaticCssComposerStory = StoryObj<typeof InputMatrix>;

export const Input: StaticCssComposerStory = {
  render: () => <InputMatrix />,
};

export const InputFocused: StaticCssComposerStory = {
  render: () => <InputFocus />,
};

export const InputStates: StaticCssComposerStory = {
  render: () => <InputStatesMatrix />,
};

export const InputFiles: StaticCssComposerStory = {
  render: () => <InputFilesMatrix />,
};

export const InputFilesMenuOpen: StaticCssComposerStory = {
  render: () => <InputFilesMenu />,
};

export const InputFilesMenuInNestedTheme: StaticCssComposerStory = {
  render: () => <InputFilesMenuNested />,
};

export const InputVoice: StaticCssComposerStory = {
  render: () => <InputVoiceMatrix />,
};

export const InputStyledOverrides: StaticCssComposerStory = {
  render: () => <InputOverrides />,
};

export const InputInThemes: StaticCssComposerStory = {
  render: () => <InputThemes />,
};

export const ThemeSwitcher: StaticCssComposerStory = {
  render: () => <ThemeSwitcherMatrix />,
};

export const ThemeCards: StaticCssComposerStory = {
  render: () => <ThemeCardsMatrix />,
};

export const ThemeSchemes: StaticCssComposerStory = {
  render: () => <ThemeSchemesMatrix />,
};

export const ThemeSchemesStates: StaticCssComposerStory = {
  render: () => <ThemeSchemesStatesMatrix />,
};

export const ThemeButton: StaticCssComposerStory = {
  render: () => <ThemeButtonMatrix />,
};

export const ThemeButtonEditTooltip: StaticCssComposerStory = {
  render: () => <ThemeButtonTooltips action="edit" />,
};

export const ThemeButtonDeleteTooltip: StaticCssComposerStory = {
  render: () => <ThemeButtonTooltips action="delete" />,
};

export const ThemePreview: StaticCssComposerStory = {
  render: () => <ThemePreviewMatrix />,
};

export default {
  title: 'Static CSS/Composer',
  component: InputMatrix,
  decorators: [
    (Story) => (
      <>
        <PausedSvgAnimations />
        <Story />
      </>
    ),
    StoryDecorator(),
  ],
} as StaticCssComposerMeta;
