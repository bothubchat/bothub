import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  AccordionMatrix,
  CheckboxMatrix,
  ChipImageMatrix,
  NestedTheme,
  PaginatorMatrix,
  RadioMatrix,
  SwitcherSelectMatrix,
  SwitchMatrix,
} from './toggles';

export type StaticCssTogglesMeta = Meta<typeof CheckboxMatrix>;

export type StaticCssTogglesStory = StoryObj<typeof CheckboxMatrix>;

export const Checkbox: StaticCssTogglesStory = {
  render: () => <CheckboxMatrix />,
};

export const Radio: StaticCssTogglesStory = {
  render: () => <RadioMatrix />,
};

export const Switch: StaticCssTogglesStory = {
  render: () => <SwitchMatrix />,
};

export const Paginator: StaticCssTogglesStory = {
  render: () => <PaginatorMatrix />,
};

export const Accordion: StaticCssTogglesStory = {
  render: () => <AccordionMatrix />,
};

export const SwitcherSelect: StaticCssTogglesStory = {
  render: () => <SwitcherSelectMatrix />,
};

export const ChipImage: StaticCssTogglesStory = {
  render: () => <ChipImageMatrix />,
};

export const NestedThemeProvider: StaticCssTogglesStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Toggles',
  component: CheckboxMatrix,
  decorators: [StoryDecorator()],
} as StaticCssTogglesMeta;
