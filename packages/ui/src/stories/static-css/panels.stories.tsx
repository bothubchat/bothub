import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  DescriptionCardGridMatrix,
  DescriptionCardMatrix,
  DeveloperKeyMatrix,
  ImageFullScreenButtonStates,
  ImageFullScreenCarousel,
  ImageFullScreenFirst,
  ImageFullScreenLoading,
  ImageFullScreenPartsMatrix,
  ImageFullScreenSingle,
  ImageFullScreenToolbarStory,
  ImageFullScreenZoom,
  NestedTheme,
  NotificationListMatrix,
  NotificationMatrix,
  PausedSvgAnimations,
  PromptMatrix,
  TableMatrix,
  UploadedFileMatrix,
} from './panels';

export type StaticCssPanelsMeta = Meta<typeof DeveloperKeyMatrix>;

export type StaticCssPanelsStory = StoryObj<typeof DeveloperKeyMatrix>;

export const DeveloperKey: StaticCssPanelsStory = {
  render: () => <DeveloperKeyMatrix />,
};

export const DescriptionCard: StaticCssPanelsStory = {
  render: () => <DescriptionCardMatrix />,
};

export const DescriptionCardGrid: StaticCssPanelsStory = {
  render: () => <DescriptionCardGridMatrix />,
};

export const Notification: StaticCssPanelsStory = {
  render: () => <NotificationMatrix />,
};

export const Notifications: StaticCssPanelsStory = {
  render: () => <NotificationListMatrix />,
};

export const Table: StaticCssPanelsStory = {
  render: () => <TableMatrix />,
};

export const UploadedFile: StaticCssPanelsStory = {
  render: () => <UploadedFileMatrix />,
};

export const ImageFullScreen: StaticCssPanelsStory = {
  render: () => <ImageFullScreenSingle />,
};

export const ImageFullScreenToolbar: StaticCssPanelsStory = {
  render: () => <ImageFullScreenToolbarStory />,
};

export const ImageFullScreenImages: StaticCssPanelsStory = {
  render: () => <ImageFullScreenCarousel />,
};

export const ImageFullScreenFirstImage: StaticCssPanelsStory = {
  render: () => <ImageFullScreenFirst />,
};

export const ImageFullScreenHover: StaticCssPanelsStory = {
  render: () => <ImageFullScreenButtonStates state="hover" />,
};

export const ImageFullScreenFocusVisibleActive: StaticCssPanelsStory = {
  render: () => <ImageFullScreenButtonStates state="focus-visible active" />,
};

export const ImageFullScreenZoomed: StaticCssPanelsStory = {
  render: () => <ImageFullScreenZoom />,
};

export const ImageFullScreenSkeleton: StaticCssPanelsStory = {
  render: () => <ImageFullScreenLoading />,
};

export const ImageFullScreenParts: StaticCssPanelsStory = {
  render: () => <ImageFullScreenPartsMatrix />,
};

export const Prompt: StaticCssPanelsStory = {
  render: () => <PromptMatrix />,
};

export const NestedThemeProvider: StaticCssPanelsStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Panels',
  component: DeveloperKeyMatrix,
  decorators: [
    (Story) => (
      <>
        <PausedSvgAnimations />
        <Story />
      </>
    ),
    StoryDecorator(),
  ],
} as StaticCssPanelsMeta;
