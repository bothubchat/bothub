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

// The same stories with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssPanelsDashboardMeta = Meta<typeof DeveloperKeyMatrix>;

export type StaticCssPanelsDashboardStory = StoryObj<typeof DeveloperKeyMatrix>;

export const DeveloperKey: StaticCssPanelsDashboardStory = {
  render: () => <DeveloperKeyMatrix />,
};

export const DescriptionCard: StaticCssPanelsDashboardStory = {
  render: () => <DescriptionCardMatrix />,
};

export const DescriptionCardGrid: StaticCssPanelsDashboardStory = {
  render: () => <DescriptionCardGridMatrix />,
};

export const Notification: StaticCssPanelsDashboardStory = {
  render: () => <NotificationMatrix />,
};

export const Notifications: StaticCssPanelsDashboardStory = {
  render: () => <NotificationListMatrix />,
};

export const Table: StaticCssPanelsDashboardStory = {
  render: () => <TableMatrix />,
};

export const UploadedFile: StaticCssPanelsDashboardStory = {
  render: () => <UploadedFileMatrix />,
};

export const ImageFullScreen: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenSingle />,
};

export const ImageFullScreenToolbar: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenToolbarStory />,
};

export const ImageFullScreenImages: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenCarousel />,
};

export const ImageFullScreenFirstImage: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenFirst />,
};

export const ImageFullScreenHover: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenButtonStates state="hover" />,
};

export const ImageFullScreenFocusVisibleActive: StaticCssPanelsDashboardStory =
  {
    render: () => <ImageFullScreenButtonStates state="focus-visible active" />,
  };

export const ImageFullScreenZoomed: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenZoom />,
};

export const ImageFullScreenSkeleton: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenLoading />,
};

export const ImageFullScreenParts: StaticCssPanelsDashboardStory = {
  render: () => <ImageFullScreenPartsMatrix />,
};

export const Prompt: StaticCssPanelsDashboardStory = {
  render: () => <PromptMatrix />,
};

export const NestedThemeProvider: StaticCssPanelsDashboardStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Panels dashboard scale',
  component: DeveloperKeyMatrix,
  decorators: [
    (Story) => (
      <>
        <PausedSvgAnimations />
        <Story />
      </>
    ),
    StoryDecorator({ scale: 'dashboard' }),
  ],
} as StaticCssPanelsDashboardMeta;
