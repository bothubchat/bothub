import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  AdaptiveButtonMatrix,
  ButtonStatesMatrix,
  ButtonVariantsMatrix,
  TooltipContentMatrix,
} from './buttons';

// The same matrices with the `dashboard` scale: other scales and no minimum
// font size.

export type StaticCssButtonsDashboardMeta = Meta<typeof ButtonVariantsMatrix>;

export type StaticCssButtonsDashboardStory = StoryObj<
  typeof ButtonVariantsMatrix
>;

export const ButtonVariants: StaticCssButtonsDashboardStory = {
  render: () => <ButtonVariantsMatrix />,
};

export const ButtonStates: StaticCssButtonsDashboardStory = {
  render: () => <ButtonStatesMatrix />,
};

export const AdaptiveButton: StaticCssButtonsDashboardStory = {
  render: () => <AdaptiveButtonMatrix />,
};

export const TooltipContent: StaticCssButtonsDashboardStory = {
  render: () => <TooltipContentMatrix />,
};

export default {
  title: 'Static CSS/Buttons dashboard scale',
  component: ButtonVariantsMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssButtonsDashboardMeta;
