import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  CustomThemesMatrix,
  FilesMatrix,
  MusicInteractionsMatrix,
  MusicMatrix,
  SchemesMatrix,
  VideoFullscreenEndedMatrix,
  VideoFullscreenMatrix,
  VideoFullscreenMenuMatrix,
  VideoFullscreenStatesMatrix,
  VideoInteractionsMatrix,
  VideoSizesMatrix,
  VideoSpeedMenuMatrix,
  VideoStatesMatrix,
  VideoTimeLineMatrix,
  VoiceMatrix,
  VoiceSelectionMatrix,
} from './message-media';

export type StaticCssMessageMediaMeta = Meta<typeof VideoStatesMatrix>;

export type StaticCssMessageMediaStory = StoryObj<typeof VideoStatesMatrix>;

export const VideoStates: StaticCssMessageMediaStory = {
  render: () => <VideoStatesMatrix />,
};

export const VideoTimeLine: StaticCssMessageMediaStory = {
  render: () => <VideoTimeLineMatrix />,
};

export const VideoInteractions: StaticCssMessageMediaStory = {
  render: () => <VideoInteractionsMatrix />,
};

export const VideoSpeedMenu: StaticCssMessageMediaStory = {
  render: () => <VideoSpeedMenuMatrix />,
};

export const VideoSizes: StaticCssMessageMediaStory = {
  render: () => <VideoSizesMatrix />,
};

export const VideoFullscreen: StaticCssMessageMediaStory = {
  render: () => <VideoFullscreenMatrix />,
};

export const VideoFullscreenStates: StaticCssMessageMediaStory = {
  render: () => <VideoFullscreenStatesMatrix />,
};

export const VideoFullscreenMenu: StaticCssMessageMediaStory = {
  render: () => <VideoFullscreenMenuMatrix />,
};

export const VideoFullscreenEnded: StaticCssMessageMediaStory = {
  render: () => <VideoFullscreenEndedMatrix />,
};

export const Music: StaticCssMessageMediaStory = {
  render: () => <MusicMatrix />,
};

export const MusicInteractions: StaticCssMessageMediaStory = {
  render: () => <MusicInteractionsMatrix />,
};

export const Voice: StaticCssMessageMediaStory = {
  render: () => <VoiceMatrix />,
};

export const Files: StaticCssMessageMediaStory = {
  render: () => <FilesMatrix />,
};

export const Schemes: StaticCssMessageMediaStory = {
  render: () => <SchemesMatrix />,
};

export const CustomThemes: StaticCssMessageMediaStory = {
  render: () => <CustomThemesMatrix />,
};

export const VoiceSelectionDefault: StaticCssMessageMediaStory = {
  render: () => <VoiceSelectionMatrix color="default" />,
};

export const VoiceSelectionGreen: StaticCssMessageMediaStory = {
  render: () => <VoiceSelectionMatrix color="green" />,
};

export const VoiceSelectionPurple: StaticCssMessageMediaStory = {
  render: () => <VoiceSelectionMatrix color="purple" />,
};

export const VoiceSelectionCustom: StaticCssMessageMediaStory = {
  render: () => <VoiceSelectionMatrix color="#E91E63" />,
};

export default {
  title: 'Static CSS/Message media',
  component: VideoStatesMatrix,
  decorators: [StoryDecorator()],
} as StaticCssMessageMediaMeta;
