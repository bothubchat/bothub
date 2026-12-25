import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  FilesMatrix,
  MusicInteractionsMatrix,
  MusicMatrix,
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
} from './message-media';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssMessageMediaDashboardMeta = Meta<typeof VideoStatesMatrix>;

export type StaticCssMessageMediaDashboardStory = StoryObj<
  typeof VideoStatesMatrix
>;

export const VideoStates: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoStatesMatrix />,
};

export const VideoTimeLine: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoTimeLineMatrix />,
};

export const VideoInteractions: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoInteractionsMatrix />,
};

export const VideoSpeedMenu: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoSpeedMenuMatrix />,
};

export const VideoSizes: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoSizesMatrix />,
};

export const VideoFullscreen: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoFullscreenMatrix />,
};

export const VideoFullscreenStates: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoFullscreenStatesMatrix />,
};

export const VideoFullscreenMenu: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoFullscreenMenuMatrix />,
};

export const VideoFullscreenEnded: StaticCssMessageMediaDashboardStory = {
  render: () => <VideoFullscreenEndedMatrix />,
};

export const Music: StaticCssMessageMediaDashboardStory = {
  render: () => <MusicMatrix />,
};

export const MusicInteractions: StaticCssMessageMediaDashboardStory = {
  render: () => <MusicInteractionsMatrix />,
};

export const Voice: StaticCssMessageMediaDashboardStory = {
  render: () => <VoiceMatrix />,
};

export const Files: StaticCssMessageMediaDashboardStory = {
  render: () => <FilesMatrix />,
};

export default {
  title: 'Static CSS/Message media dashboard scale',
  component: VideoStatesMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssMessageMediaDashboardMeta;
