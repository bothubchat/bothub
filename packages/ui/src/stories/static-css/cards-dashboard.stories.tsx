import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BannersMatrix,
  BookmarkMatrix,
  PresetMatrix,
  ReferralMatrix,
  TariffMatrix,
} from './cards';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssCardsDashboardMeta = Meta<typeof BannersMatrix>;

export type StaticCssCardsDashboardStory = StoryObj<typeof BannersMatrix>;

export const Banners: StaticCssCardsDashboardStory = {
  render: () => <BannersMatrix />,
};

export const Referral: StaticCssCardsDashboardStory = {
  render: () => <ReferralMatrix />,
};

export const Tariff: StaticCssCardsDashboardStory = {
  render: () => <TariffMatrix />,
};

export const Preset: StaticCssCardsDashboardStory = {
  render: () => <PresetMatrix />,
};

export const Bookmark: StaticCssCardsDashboardStory = {
  render: () => <BookmarkMatrix />,
};

export default {
  title: 'Static CSS/Cards dashboard scale',
  component: BannersMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssCardsDashboardMeta;
