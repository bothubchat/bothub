import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  DropzoneFieldMatrix,
  FieldsNestedTheme,
  FileFieldMatrix,
  RangeFieldMatrix,
  TextAreaFieldMatrix,
  TextFieldMatrix,
  TextFieldOverridesMatrix,
} from './fields';

export type StaticCssFieldsMeta = Meta<typeof TextFieldMatrix>;

export type StaticCssFieldsStory = StoryObj<typeof TextFieldMatrix>;

export const TextField: StaticCssFieldsStory = {
  render: () => <TextFieldMatrix />,
};

export const TextFieldOverrides: StaticCssFieldsStory = {
  render: () => <TextFieldOverridesMatrix />,
};

export const TextAreaField: StaticCssFieldsStory = {
  render: () => <TextAreaFieldMatrix />,
};

export const FileField: StaticCssFieldsStory = {
  render: () => <FileFieldMatrix />,
};

export const DropzoneField: StaticCssFieldsStory = {
  render: () => <DropzoneFieldMatrix />,
};

export const RangeField: StaticCssFieldsStory = {
  render: () => <RangeFieldMatrix />,
};

export const NestedThemeProvider: StaticCssFieldsStory = {
  render: () => <FieldsNestedTheme />,
};

export default {
  title: 'Static CSS/Fields',
  component: TextFieldMatrix,
  decorators: [StoryDecorator()],
} as StaticCssFieldsMeta;
