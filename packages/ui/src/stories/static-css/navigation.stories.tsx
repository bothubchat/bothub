import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  ActionMessageMatrix,
  BreadcrumbsMatrix,
  LinkMatrix,
  LogosMatrix,
  StepperMatrix,
} from './navigation';

export type StaticCssNavigationMeta = Meta<typeof LinkMatrix>;

export type StaticCssNavigationStory = StoryObj<typeof LinkMatrix>;

export const Link: StaticCssNavigationStory = {
  render: () => <LinkMatrix />,
};

export const Breadcrumbs: StaticCssNavigationStory = {
  render: () => <BreadcrumbsMatrix />,
};

export const Stepper: StaticCssNavigationStory = {
  render: () => <StepperMatrix />,
};

export const ActionMessage: StaticCssNavigationStory = {
  render: () => <ActionMessageMatrix />,
};

export const Logos: StaticCssNavigationStory = {
  render: () => <LogosMatrix />,
};

export default {
  title: 'Static CSS/Navigation',
  component: LinkMatrix,
  decorators: [StoryDecorator()],
} as StaticCssNavigationMeta;
