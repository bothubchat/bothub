import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  FooterMatrix,
  FooterMobileMatrix,
  HeaderDashboardMenuOpenMatrix,
  HeaderMenuOpenMatrix,
  HeaderVariantsMatrix,
  LangDropdownMatrix,
  MenuNavMatrix,
  MultilevelMenuMatrix,
  NavInMenuMatrix,
  NavMatrix,
  NestedTheme,
  PartsMatrix,
  ToggleButtonMatrix,
  UserMatrix,
} from './header';

// The same stories with the `dashboard` scale of BothubStyleSheetManager:
// other scales and no minimum font size.

export type StaticCssHeaderDashboardMeta = Meta<typeof HeaderVariantsMatrix>;

export type StaticCssHeaderDashboardStory = StoryObj<
  typeof HeaderVariantsMatrix
>;

export const HeaderVariants: StaticCssHeaderDashboardStory = {
  render: () => <HeaderVariantsMatrix />,
};

export const HeaderMenuOpen: StaticCssHeaderDashboardStory = {
  render: () => <HeaderMenuOpenMatrix />,
};

export const HeaderDashboardMenuOpen: StaticCssHeaderDashboardStory = {
  render: () => <HeaderDashboardMenuOpenMatrix />,
};

export const Nav: StaticCssHeaderDashboardStory = {
  render: () => <NavMatrix />,
};

export const NavInMenu: StaticCssHeaderDashboardStory = {
  render: () => <NavInMenuMatrix />,
};

export const LangDropdown: StaticCssHeaderDashboardStory = {
  render: () => <LangDropdownMatrix />,
};

export const User: StaticCssHeaderDashboardStory = {
  render: () => <UserMatrix />,
};

export const ToggleButton: StaticCssHeaderDashboardStory = {
  render: () => <ToggleButtonMatrix />,
};

export const MenuNav: StaticCssHeaderDashboardStory = {
  render: () => <MenuNavMatrix />,
};

export const MultilevelMenu: StaticCssHeaderDashboardStory = {
  render: () => <MultilevelMenuMatrix />,
};

export const Footer: StaticCssHeaderDashboardStory = {
  render: () => <FooterMatrix />,
};

export const FooterMobile: StaticCssHeaderDashboardStory = {
  render: () => <FooterMobileMatrix />,
};

export const Parts: StaticCssHeaderDashboardStory = {
  render: () => <PartsMatrix />,
};

export const NestedThemeProvider: StaticCssHeaderDashboardStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Header dashboard scale',
  component: HeaderVariantsMatrix,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
} as StaticCssHeaderDashboardMeta;
