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

export type StaticCssOverlayMeta = Meta<typeof BackdropMatrix>;

export type StaticCssOverlayStory = StoryObj<typeof BackdropMatrix>;

export const Portal: StaticCssOverlayStory = {
  render: () => <PortalMatrix />,
};

export const Backdrop: StaticCssOverlayStory = {
  render: () => <BackdropMatrix />,
};

export const ModalWindow: StaticCssOverlayStory = {
  render: () => <ModalWindowMatrix />,
};

export const Modal: StaticCssOverlayStory = {
  render: () => <ModalOpen />,
};

export const ModalScrollModal: StaticCssOverlayStory = {
  render: () => <ModalScroll />,
};

export const ModalScrollModalShort: StaticCssOverlayStory = {
  render: () => <ModalScrollShort />,
};

export const ModalScrollbar: StaticCssOverlayStory = {
  render: () => <ModalScrollbarWindow />,
};

export const ModalWithoutBackdrop: StaticCssOverlayStory = {
  render: () => <ModalNoBackdrop />,
};

export const Drawer: StaticCssOverlayStory = {
  render: () => <DrawerOpen />,
};

export const DrawerWithoutTitle: StaticCssOverlayStory = {
  render: () => <DrawerNoTitle />,
};

export const DrawerCloseHover: StaticCssOverlayStory = {
  render: () => <DrawerCloseButtonStates state="hover" />,
};

export const DrawerCloseFocusVisibleActive: StaticCssOverlayStory = {
  render: () => <DrawerCloseButtonStates state="focus-visible active" />,
};

export default {
  title: 'Static CSS/Overlay',
  component: BackdropMatrix,
  decorators: [StoryDecorator()],
} as StaticCssOverlayMeta;
