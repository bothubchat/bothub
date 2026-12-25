import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  ColorPickerMatrix,
  ColorPickerMenusMatrix,
  ColorPickerOpenMatrix,
  DatepickerMatrix,
  DatepickerOpenMatrix,
  MenuDropdownMatrix,
  MenuLongMatrix,
  MenuMatrix,
  MenuNestedThemeMatrix,
  MenuPortalMatrix,
  RangeSettingsMatrix,
  SliderMatrix,
} from './controls';

export type StaticCssControlsMeta = Meta<typeof SliderMatrix>;

export type StaticCssControlsStory = StoryObj<typeof SliderMatrix>;

export const Slider: StaticCssControlsStory = {
  render: () => <SliderMatrix />,
};

export const RangeSettings: StaticCssControlsStory = {
  render: () => <RangeSettingsMatrix />,
};

export const Menu: StaticCssControlsStory = {
  render: () => <MenuMatrix />,
};

export const MenuNestedTheme: StaticCssControlsStory = {
  render: () => <MenuNestedThemeMatrix />,
};

export const MenuPortal: StaticCssControlsStory = {
  render: () => <MenuPortalMatrix />,
};

export const MenuLong: StaticCssControlsStory = {
  render: () => <MenuLongMatrix />,
};

export const MenuDropdown: StaticCssControlsStory = {
  render: () => <MenuDropdownMatrix />,
};

export const ColorPicker: StaticCssControlsStory = {
  render: () => <ColorPickerMatrix />,
};

export const ColorPickerOpen: StaticCssControlsStory = {
  render: () => <ColorPickerOpenMatrix />,
};

export const ColorPickerMenus: StaticCssControlsStory = {
  render: () => <ColorPickerMenusMatrix />,
};

export const Datepicker: StaticCssControlsStory = {
  render: () => <DatepickerMatrix />,
};

export const DatepickerOpen: StaticCssControlsStory = {
  render: () => <DatepickerOpenMatrix />,
};

export default {
  title: 'Static CSS/Controls',
  component: SliderMatrix,
  decorators: [StoryDecorator()],
} as StaticCssControlsMeta;
