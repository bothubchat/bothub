import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  AccordionMatrix,
  CheckboxMatrix,
  ChipImageMatrix,
  PaginatorMatrix,
  RadioMatrix,
  SwitcherSelectMatrix,
  SwitchMatrix,
} from './toggles';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssTogglesDashboardMeta = Meta<typeof CheckboxMatrix>;

export type StaticCssTogglesDashboardStory = StoryObj<typeof CheckboxMatrix>;

export const Checkbox: StaticCssTogglesDashboardStory = {
  render: () => <CheckboxMatrix />,
};

export const Radio: StaticCssTogglesDashboardStory = {
  render: () => <RadioMatrix />,
};

export const Switch: StaticCssTogglesDashboardStory = {
  render: () => <SwitchMatrix />,
};

export const Paginator: StaticCssTogglesDashboardStory = {
  render: () => <PaginatorMatrix />,
};

export const Accordion: StaticCssTogglesDashboardStory = {
  render: () => <AccordionMatrix />,
};

export const SwitcherSelect: StaticCssTogglesDashboardStory = {
  render: () => <SwitcherSelectMatrix />,
};

export const ChipImage: StaticCssTogglesDashboardStory = {
  render: () => <ChipImageMatrix />,
};

export default {
  title: 'Static CSS/Toggles dashboard scale',
  component: CheckboxMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssTogglesDashboardMeta;
