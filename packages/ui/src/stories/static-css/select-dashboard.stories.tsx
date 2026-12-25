import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BadgeSelectDropdownMatrix,
  LangSwitcherMatrix,
  SelectFieldMatrix,
  SelectFieldPartsMatrix,
  SelectModalPartsMatrix,
  SelectOpenMatrix,
  SelectOptionsMatrix,
  SelectOptionStatesMatrix,
} from './select';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssSelectDashboardMeta = Meta<typeof SelectFieldMatrix>;

export type StaticCssSelectDashboardStory = StoryObj<typeof SelectFieldMatrix>;

export const SelectField: StaticCssSelectDashboardStory = {
  render: () => <SelectFieldMatrix />,
};

export const SelectFieldParts: StaticCssSelectDashboardStory = {
  render: () => <SelectFieldPartsMatrix />,
};

export const Options: StaticCssSelectDashboardStory = {
  render: () => <SelectOptionsMatrix />,
};

export const OptionStates: StaticCssSelectDashboardStory = {
  render: () => <SelectOptionStatesMatrix />,
};

export const SelectModalParts: StaticCssSelectDashboardStory = {
  render: () => <SelectModalPartsMatrix />,
};

export const Open: StaticCssSelectDashboardStory = {
  render: () => <SelectOpenMatrix />,
};

export const LangSwitcher: StaticCssSelectDashboardStory = {
  render: () => <LangSwitcherMatrix />,
};

export const BadgeSelectDropdown: StaticCssSelectDashboardStory = {
  render: () => <BadgeSelectDropdownMatrix />,
};

export default {
  title: 'Static CSS/Select dashboard scale',
  component: SelectFieldMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssSelectDashboardMeta;
