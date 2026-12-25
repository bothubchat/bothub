import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  AdaptiveButtonMatrix,
  ButtonOverridesMatrix,
  ButtonPropsMatrix,
  ButtonStatesMatrix,
  ButtonVariantsMatrix,
  NestedTheme,
  TooltipContentMatrix,
  TooltipPartsMatrix,
  TooltipPlacementsMatrix,
} from './buttons';

export type StaticCssButtonsMeta = Meta<typeof ButtonVariantsMatrix>;

export type StaticCssButtonsStory = StoryObj<typeof ButtonVariantsMatrix>;

export const ButtonVariants: StaticCssButtonsStory = {
  render: () => <ButtonVariantsMatrix />,
};

export const ButtonStates: StaticCssButtonsStory = {
  render: () => <ButtonStatesMatrix />,
};

export const ButtonProps: StaticCssButtonsStory = {
  render: () => <ButtonPropsMatrix />,
};

export const ButtonOverrides: StaticCssButtonsStory = {
  render: () => <ButtonOverridesMatrix />,
};

export const AdaptiveButton: StaticCssButtonsStory = {
  render: () => <AdaptiveButtonMatrix />,
};

export const TooltipPlacements: StaticCssButtonsStory = {
  render: () => <TooltipPlacementsMatrix />,
};

export const TooltipContent: StaticCssButtonsStory = {
  render: () => <TooltipContentMatrix />,
};

export const TooltipParts: StaticCssButtonsStory = {
  render: () => <TooltipPartsMatrix />,
};

export const NestedThemeProvider: StaticCssButtonsStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Buttons',
  component: ButtonVariantsMatrix,
  decorators: [StoryDecorator()],
} as StaticCssButtonsMeta;
