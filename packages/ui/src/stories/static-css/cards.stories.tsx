import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BannersMatrix,
  BookmarkMatrix,
  PresetMatrix,
  ReferralMatrix,
  TariffMatrix,
} from './cards';

export type StaticCssCardsMeta = Meta<typeof BannersMatrix>;

export type StaticCssCardsStory = StoryObj<typeof BannersMatrix>;

export const Banners: StaticCssCardsStory = {
  render: () => <BannersMatrix />,
};

export const Referral: StaticCssCardsStory = {
  render: () => <ReferralMatrix />,
};

export const Tariff: StaticCssCardsStory = {
  render: () => <TariffMatrix />,
};

export const Preset: StaticCssCardsStory = {
  render: () => <PresetMatrix />,
};

export const Bookmark: StaticCssCardsStory = {
  render: () => <BookmarkMatrix />,
};

export default {
  title: 'Static CSS/Cards',
  component: BannersMatrix,
  decorators: [StoryDecorator()],
} as StaticCssCardsMeta;
