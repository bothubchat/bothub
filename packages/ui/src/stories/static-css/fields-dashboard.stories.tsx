import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  DropzoneFieldMatrix,
  FileFieldMatrix,
  RangeFieldMatrix,
  TextAreaFieldMatrix,
  TextFieldMatrix,
  TextFieldOverridesMatrix,
} from './fields';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssFieldsDashboardMeta = Meta<typeof TextFieldMatrix>;

export type StaticCssFieldsDashboardStory = StoryObj<typeof TextFieldMatrix>;

export const TextField: StaticCssFieldsDashboardStory = {
  render: () => <TextFieldMatrix />,
};

export const TextFieldOverrides: StaticCssFieldsDashboardStory = {
  render: () => <TextFieldOverridesMatrix />,
};

export const TextAreaField: StaticCssFieldsDashboardStory = {
  render: () => <TextAreaFieldMatrix />,
};

export const FileField: StaticCssFieldsDashboardStory = {
  render: () => <FileFieldMatrix />,
};

export const DropzoneField: StaticCssFieldsDashboardStory = {
  render: () => <DropzoneFieldMatrix />,
};

export const RangeField: StaticCssFieldsDashboardStory = {
  render: () => <RangeFieldMatrix />,
};

export default {
  title: 'Static CSS/Fields dashboard scale',
  component: TextFieldMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssFieldsDashboardMeta;
