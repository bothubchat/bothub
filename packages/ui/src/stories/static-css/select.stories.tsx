import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BadgeSelectDropdownMatrix,
  LangSwitcherMatrix,
  SelectFieldMatrix,
  SelectFieldPartsMatrix,
  SelectModalPartsMatrix,
  SelectNestedTheme,
  SelectOpenMatrix,
  SelectOptionsMatrix,
  SelectOptionStatesMatrix,
} from './select';

export type StaticCssSelectMeta = Meta<typeof SelectFieldMatrix>;

export type StaticCssSelectStory = StoryObj<typeof SelectFieldMatrix>;

export const SelectField: StaticCssSelectStory = {
  render: () => <SelectFieldMatrix />,
};

export const SelectFieldParts: StaticCssSelectStory = {
  render: () => <SelectFieldPartsMatrix />,
};

export const Options: StaticCssSelectStory = {
  render: () => <SelectOptionsMatrix />,
};

export const OptionStates: StaticCssSelectStory = {
  render: () => <SelectOptionStatesMatrix />,
};

export const SelectModalParts: StaticCssSelectStory = {
  render: () => <SelectModalPartsMatrix />,
};

export const Open: StaticCssSelectStory = {
  render: () => <SelectOpenMatrix />,
};

export const LangSwitcher: StaticCssSelectStory = {
  render: () => <LangSwitcherMatrix />,
};

export const BadgeSelectDropdown: StaticCssSelectStory = {
  render: () => <BadgeSelectDropdownMatrix />,
};

export const NestedThemeProvider: StaticCssSelectStory = {
  render: () => <SelectNestedTheme />,
};

export default {
  title: 'Static CSS/Select',
  component: SelectFieldMatrix,
  decorators: [StoryDecorator()],
} as StaticCssSelectMeta;
