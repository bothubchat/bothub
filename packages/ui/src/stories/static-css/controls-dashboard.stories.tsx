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

// The same stories with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssControlsDashboardMeta = Meta<typeof SliderMatrix>;

export type StaticCssControlsDashboardStory = StoryObj<typeof SliderMatrix>;

export const Slider: StaticCssControlsDashboardStory = {
  render: () => <SliderMatrix />,
};

export const RangeSettings: StaticCssControlsDashboardStory = {
  render: () => <RangeSettingsMatrix />,
};

export const Menu: StaticCssControlsDashboardStory = {
  render: () => <MenuMatrix />,
};

export const MenuNestedTheme: StaticCssControlsDashboardStory = {
  render: () => <MenuNestedThemeMatrix />,
};

export const MenuPortal: StaticCssControlsDashboardStory = {
  render: () => <MenuPortalMatrix />,
};

export const MenuLong: StaticCssControlsDashboardStory = {
  render: () => <MenuLongMatrix />,
};

export const MenuDropdown: StaticCssControlsDashboardStory = {
  render: () => <MenuDropdownMatrix />,
};

export const ColorPicker: StaticCssControlsDashboardStory = {
  render: () => <ColorPickerMatrix />,
};

export const ColorPickerOpen: StaticCssControlsDashboardStory = {
  render: () => <ColorPickerOpenMatrix />,
};

export const ColorPickerMenus: StaticCssControlsDashboardStory = {
  render: () => <ColorPickerMenusMatrix />,
};

export const Datepicker: StaticCssControlsDashboardStory = {
  render: () => <DatepickerMatrix />,
};

export const DatepickerOpen: StaticCssControlsDashboardStory = {
  render: () => <DatepickerOpenMatrix />,
};

export default {
  title: 'Static CSS/Controls dashboard scale',
  component: SliderMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssControlsDashboardMeta;
