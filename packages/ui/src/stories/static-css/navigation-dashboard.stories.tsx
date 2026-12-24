import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  ActionMessageMatrix,
  BreadcrumbsMatrix,
  LinkMatrix,
  LogosMatrix,
  StepperMatrix,
} from './navigation';

// The same matrices with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssNavigationDashboardMeta = Meta<typeof LinkMatrix>;

export type StaticCssNavigationDashboardStory = StoryObj<typeof LinkMatrix>;

export const Link: StaticCssNavigationDashboardStory = {
  render: () => <LinkMatrix />,
};

export const Breadcrumbs: StaticCssNavigationDashboardStory = {
  render: () => <BreadcrumbsMatrix />,
};

export const Stepper: StaticCssNavigationDashboardStory = {
  render: () => <StepperMatrix />,
};

export const ActionMessage: StaticCssNavigationDashboardStory = {
  render: () => <ActionMessageMatrix />,
};

export const Logos: StaticCssNavigationDashboardStory = {
  render: () => <LogosMatrix />,
};

export default {
  title: 'Static CSS/Navigation (dashboard scale)',
  component: LinkMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssNavigationDashboardMeta;
