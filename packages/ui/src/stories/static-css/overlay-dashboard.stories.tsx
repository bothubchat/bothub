import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  BackdropMatrix,
  DrawerCloseButtonStates,
  DrawerNoTitle,
  DrawerOpen,
  ModalNoBackdrop,
  ModalOpen,
  ModalScroll,
  ModalScrollbarWindow,
  ModalScrollShort,
  ModalWindowMatrix,
  PortalMatrix,
} from './overlay';

// The same stories with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssOverlayDashboardMeta = Meta<typeof BackdropMatrix>;

export type StaticCssOverlayDashboardStory = StoryObj<typeof BackdropMatrix>;

export const Portal: StaticCssOverlayDashboardStory = {
  render: () => <PortalMatrix />,
};

export const Backdrop: StaticCssOverlayDashboardStory = {
  render: () => <BackdropMatrix />,
};

export const ModalWindow: StaticCssOverlayDashboardStory = {
  render: () => <ModalWindowMatrix />,
};

export const Modal: StaticCssOverlayDashboardStory = {
  render: () => <ModalOpen />,
};

export const ModalScrollModal: StaticCssOverlayDashboardStory = {
  render: () => <ModalScroll />,
};

export const ModalScrollModalShort: StaticCssOverlayDashboardStory = {
  render: () => <ModalScrollShort />,
};

export const ModalScrollbar: StaticCssOverlayDashboardStory = {
  render: () => <ModalScrollbarWindow />,
};

export const ModalWithoutBackdrop: StaticCssOverlayDashboardStory = {
  render: () => <ModalNoBackdrop />,
};

export const Drawer: StaticCssOverlayDashboardStory = {
  render: () => <DrawerOpen />,
};

export const DrawerWithoutTitle: StaticCssOverlayDashboardStory = {
  render: () => <DrawerNoTitle />,
};

export const DrawerCloseHover: StaticCssOverlayDashboardStory = {
  render: () => <DrawerCloseButtonStates state="hover" />,
};

export const DrawerCloseFocusVisibleActive: StaticCssOverlayDashboardStory = {
  render: () => <DrawerCloseButtonStates state="focus-visible active" />,
};

export default {
  title: 'Static CSS/Overlay dashboard scale',
  component: BackdropMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssOverlayDashboardMeta;
