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

export type StaticCssHeaderMeta = Meta<typeof HeaderVariantsMatrix>;

export type StaticCssHeaderStory = StoryObj<typeof HeaderVariantsMatrix>;

export const HeaderVariants: StaticCssHeaderStory = {
  render: () => <HeaderVariantsMatrix />,
};

export const HeaderMenuOpen: StaticCssHeaderStory = {
  render: () => <HeaderMenuOpenMatrix />,
};

export const HeaderDashboardMenuOpen: StaticCssHeaderStory = {
  render: () => <HeaderDashboardMenuOpenMatrix />,
};

export const Nav: StaticCssHeaderStory = {
  render: () => <NavMatrix />,
};

export const NavInMenu: StaticCssHeaderStory = {
  render: () => <NavInMenuMatrix />,
};

export const LangDropdown: StaticCssHeaderStory = {
  render: () => <LangDropdownMatrix />,
};

export const User: StaticCssHeaderStory = {
  render: () => <UserMatrix />,
};

export const ToggleButton: StaticCssHeaderStory = {
  render: () => <ToggleButtonMatrix />,
};

export const MenuNav: StaticCssHeaderStory = {
  render: () => <MenuNavMatrix />,
};

export const MultilevelMenu: StaticCssHeaderStory = {
  render: () => <MultilevelMenuMatrix />,
};

export const Footer: StaticCssHeaderStory = {
  render: () => <FooterMatrix />,
};

export const FooterMobile: StaticCssHeaderStory = {
  render: () => <FooterMobileMatrix />,
};

export const Parts: StaticCssHeaderStory = {
  render: () => <PartsMatrix />,
};

export const NestedThemeProvider: StaticCssHeaderStory = {
  render: () => <NestedTheme />,
};

export default {
  title: 'Static CSS/Header',
  component: HeaderVariantsMatrix,
  decorators: [StoryDecorator()],
} as StaticCssHeaderMeta;
