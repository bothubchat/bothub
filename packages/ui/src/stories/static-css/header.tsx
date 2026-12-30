import React, { useEffect, useRef } from 'react';
import { Globals } from '@react-spring/web';
import { Button } from '@/ui/components/button';
import { IconProps } from '@/ui/components/icon';
import { Logo } from '@/ui/components/logo';
import { Typography } from '@/ui/components/typography';
import {
  Header,
  HeaderLangDropdown,
  HeaderLangDropdownItem,
  HeaderLangDropdownList,
  HeaderLogoLink,
  HeaderMenuNav,
  HeaderMenuProvider,
  HeaderMenuToggleButton,
  HeaderNav,
  HeaderNavDropdown,
  HeaderNavDropdownItem,
  HeaderNavDropdownList,
  HeaderNavLink,
  HeaderProvider,
  HeaderUser,
  HeaderUserButton,
  HeaderUserInfo,
  HeaderUserInfoAvatar,
  HeaderUserInfoItem,
  HeaderUserInfoList,
  HeaderVariant,
  MenuItems,
  MultilevelMenu,
} from '@/ui/components/header';
import type { TMenuItem } from '@/ui/components/header/multi-level-menu/types';
import {
  Footer,
  FooterColumn,
  FooterColumnLabel,
  FooterLogoLink,
  FooterMobile,
  FooterNav,
  FooterNavLink,
  FooterText,
} from '@/ui/components/footer';
import {
  ActionChatIcon,
  ArticleIcon,
  BlackForestLabsIcon,
  BookmarksBigIcon,
  BotCircleIcon,
  BusinessColoredIcon,
  ChatsIcon,
  CodeGenerationIcon,
  CoderIcon,
  DashboardIcon,
  EmailCircleIcon,
  ImageGenerationIcon,
  Imagine2Icon,
  LogoutIcon,
  PresetsBigIcon,
  ReferalIcon,
  SettingsIcon,
  StarGradientIcon,
  StarIcon,
  StarsIcon,
  TariffIcon,
  TextGenerationIcon,
  TgCircleIcon,
  TgColoredIcon,
  UserProfileIcon,
} from '@/ui/icons';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import { part } from '@/ui/utils/part';
import { Page, Row, scaledPx } from './page';
import styles from './header.module.scss';

// Header (all its parts: nav, nav links and dropdowns, the lang dropdown,
// the user, the user info, the menu and its toggle button, the menu nav,
// the multi-level menu) and Footer (and FooterMobile) in every variant,
// open, inside and outside the menu of a header, in their interactive
// states, with the overrides apps write. The 900 and 375 px frames show the
// tablet and the mobile layouts.

// The open animations of react-spring end at once, so that the screenshots
// of two builds show the same frame. Only the stories of this matrix load
// this module.
Globals.assign({ skipAnimation: true });

const noop = () => {};

const Label = part('code')({ className: styles.label });

// The containing block of the fixed parts inside (a main header, the
// dashboard menu, a preset FooterMobile): a transform makes an element the
// containing block of its fixed descendants.
const Stage = part('div')<{ $height?: number }>(({ $height = 0 }) => ({
  className: styles.stage,
  style: { minHeight: scaledPx($height) },
}));

// Room for the absolutely positioned dropdown bodies.
const Frame = part('div')<{ $width?: number; $height?: number }>(
  ({ $width, $height = 0 }) => ({
    className: styles.frame,
    style: {
      width: $width && scaledPx($width),
      minHeight: scaledPx($height),
    },
  }),
);

/**
 * Opens what is inside once it has mounted: clicks the elements that match
 * `click`, sends `pointerdown` to `pointerDown` and `mouseover` (React's
 * onMouseEnter) to `mouseOver`. Selectors of tags and attributes: the same
 * in both builds.
 */
const Opened: React.FC<
  React.PropsWithChildren<{
    click?: string;
    pointerDown?: string;
    mouseOver?: string;
  }>
> = ({ click, pointerDown, mouseOver, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const root = ref.current;
    if (done.current || !root) {
      return;
    }
    done.current = true;
    if (click) {
      root.querySelectorAll<HTMLElement>(click).forEach((element) => {
        element.click();
      });
    }
    if (pointerDown) {
      root.querySelectorAll(pointerDown).forEach((element) => {
        element.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true }),
        );
      });
    }
    // After the clicks have rendered what they open.
    const timeout = setTimeout(() => {
      if (mouseOver) {
        root.querySelectorAll(mouseOver).forEach((element) => {
          element.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        });
      }
    }, 50);
    return () => clearTimeout(timeout);
  }, [click, pointerDown, mouseOver]);

  return (
    <div
      ref={ref}
      style={{ display: 'contents' }}
    >
      {children}
    </div>
  );
};

/** A header context without a Header around: its parts alone. */
const InHeader: React.FC<
  React.PropsWithChildren<{ variant: HeaderVariant; inMenu?: boolean }>
> = ({ variant, inMenu = false, children }) => (
  <HeaderProvider
    variant={variant}
    isMenuOpen={false}
    setIsMenuOpen={noop}
  >
    <HeaderMenuProvider isInMenu={inMenu}>{children}</HeaderMenuProvider>
  </HeaderProvider>
);

const variants: HeaderVariant[] = ['main', 'dashboard'];

const logo = (
  <HeaderLogoLink href="#home">
    <Logo />
  </HeaderLogoLink>
);

const LangDropdown: React.FC<{ state?: string }> = ({ state }) => (
  <HeaderLangDropdown
    lang="ru"
    data-vr-state={state}
    data-vr-target={state && 'button'}
  >
    <HeaderLangDropdownList>
      <HeaderLangDropdownItem>ru</HeaderLangDropdownItem>
      <HeaderLangDropdownItem data-vr-state="hover">en</HeaderLangDropdownItem>
      <HeaderLangDropdownItem>es</HeaderLangDropdownItem>
    </HeaderLangDropdownList>
  </HeaderLangDropdown>
);

const UserInfo: React.FC = () => (
  <HeaderUserInfo
    avatar={<HeaderUserInfoAvatar />}
    name="Артём"
    tokens="2 023 CAPS"
  >
    <HeaderUserInfoList>
      <HeaderUserInfoItem icon={<DashboardIcon />}>Дашборд</HeaderUserInfoItem>
      <HeaderUserInfoItem
        icon={<UserProfileIcon />}
        data-vr-state="hover"
        data-vr-target=":scope > span"
      >
        Профиль
      </HeaderUserInfoItem>
      <HeaderUserInfoItem icon={<SettingsIcon />}>Настройки</HeaderUserInfoItem>
      <HeaderUserInfoItem icon={<LogoutIcon />}>Выйти</HeaderUserInfoItem>
    </HeaderUserInfoList>
  </HeaderUserInfo>
);

const DropdownItems: React.FC = () => (
  <HeaderNavDropdownList>
    <HeaderNavDropdownItem
      href="#telegram"
      icon={<TgColoredIcon />}
      title="Telegram"
      text="ChatGPT в Telegram"
    />
    <HeaderNavDropdownItem
      href="#business"
      icon={<BusinessColoredIcon />}
      title="Бизнесу"
      text="ChatGPT для бизнеса"
      data-vr-state="hover"
      data-vr-target=":scope > div"
    />
    <HeaderNavDropdownItem
      href="#article"
      icon={<ArticleIcon />}
      title="Статьи"
      text="Генератор статей"
      data-vr-state="active"
      data-vr-target=":scope > div"
    />
  </HeaderNavDropdownList>
);

const MainNav: React.FC = () => (
  <HeaderNav>
    <HeaderNavDropdown label="Продукты">
      <DropdownItems />
    </HeaderNavDropdown>
    <HeaderNavLink href="#plans">Тарифы</HeaderNavLink>
    <HeaderNavLink
      href="#contacts"
      data-vr-state="hover"
    >
      Контакты
    </HeaderNavLink>
    <HeaderNavLink
      href="#active"
      active
    >
      Активная
    </HeaderNavLink>
  </HeaderNav>
);

const DashboardNav: React.FC = () => (
  <HeaderNav>
    <HeaderNavLink
      icon={<ChatsIcon />}
      href="#chats"
      active
    >
      Чаты
    </HeaderNavLink>
    <HeaderNavLink
      icon={<BookmarksBigIcon />}
      href="#bookmarks"
      data-vr-state="hover"
    >
      Закладки
    </HeaderNavLink>
    <HeaderNavLink
      icon={<PresetsBigIcon />}
      href="#presets"
    >
      Пресеты
    </HeaderNavLink>
    <HeaderNavDropdown label="Ещё">
      <DropdownItems />
    </HeaderNavDropdown>
  </HeaderNav>
);

const headerProps = (variant: HeaderVariant | 'admin') => ({
  variant,
  logo,
  nav: variant === 'main' ? <MainNav /> : <DashboardNav />,
  lang: <LangDropdown />,
  user: (
    <HeaderUser>
      {variant === 'main' ? (
        <HeaderUserButton>Авторизация</HeaderUserButton>
      ) : (
        <UserInfo />
      )}
    </HeaderUser>
  ),
  buttonsTablet: (
    <Button variant="secondary">
      <SettingsIcon />
    </Button>
  ),
  menuToggleAriaLabel: 'menu',
});

export const HeaderVariantsMatrix: React.FC = () => (
  <Page>
    {(['main', 'dashboard', 'admin'] as const).map((variant) => (
      <Row key={variant}>
        <Label>variant={variant}</Label>
        <Stage>
          <Header {...headerProps(variant)} />
        </Stage>
      </Row>
    ))}
    <Row>
      <Label>infoBlock, tabletMenuOpen, className, style, id</Label>
      <Stage>
        <Header
          {...headerProps('dashboard')}
          infoBlock={
            <Typography variant="body-s-medium">Информационный блок</Typography>
          }
          tabletMenuOpen
          onTabletOpen={noop}
          className="custom-header"
          style={{ outline: '1px solid #ff8800' }}
          id="header-id"
        />
      </Stage>
    </Row>
    <Row>
      <Label>main, no nav and user</Label>
      <Stage>
        <Header
          logo={logo}
          lang={<LangDropdown />}
        />
      </Stage>
    </Row>
  </Page>
);

const MenuNav: React.FC<{ variant: HeaderVariant; count?: number }> = ({
  variant,
  count = 6,
}) => (
  <HeaderNav>
    <HeaderNavDropdown label="Продукты">
      <DropdownItems />
    </HeaderNavDropdown>
    {Array.from({ length: count }, (_, index) => (
      <HeaderNavLink
        key={index}
        href={`#link-${index}`}
        icon={variant === 'dashboard' ? <ChatsIcon /> : undefined}
        active={index === 0}
      >
        Ссылка меню {index + 1}
      </HeaderNavLink>
    ))}
  </HeaderNav>
);

/** A main header with its menu open: the page under it doesn't scroll. */
export const HeaderMenuOpenMatrix: React.FC = () => (
  <Opened click="nav > div > span">
    <Stage $height={800}>
      <Header
        {...headerProps('main')}
        nav={
          <MenuNav
            variant="main"
            count={12}
          />
        }
        user={
          <HeaderUser>
            <UserInfo />
          </HeaderUser>
        }
        themeSwitcher={<Typography>Тема</Typography>}
        open
        onOpen={noop}
      />
    </Stage>
  </Opened>
);

/** Dashboard headers with their menu open, a preset one and not. */
export const HeaderDashboardMenuOpenMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>dashboard, isPreset, open</Label>
      <Opened click="nav > div > span">
        <Stage $height={760}>
          <Header
            {...headerProps('dashboard')}
            nav={
              <MenuNav
                variant="dashboard"
                count={12}
              />
            }
            isPreset
            open
            onOpen={noop}
          />
        </Stage>
      </Opened>
    </Row>
    <Row>
      <Label>dashboard, open</Label>
      <Stage $height={120}>
        <Header
          {...headerProps('dashboard')}
          open
          onOpen={noop}
        />
      </Stage>
    </Row>
    <Row>
      <Label>admin, open</Label>
      <Stage $height={120}>
        <Header
          {...headerProps('admin')}
          open
          onOpen={noop}
        />
      </Stage>
    </Row>
  </Page>
);

export const NavMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) => (
      <React.Fragment key={variant}>
        <Row>
          <Label>nav {variant}</Label>
          <Frame $height={60}>
            <InHeader variant={variant}>
              {variant === 'main' ? <MainNav /> : <DashboardNav />}
            </InHeader>
          </Frame>
        </Row>
        <Row>
          <Label>dropdown {variant} open</Label>
          <Opened click="nav > div > span">
            <Frame
              $width={720}
              $height={420}
            >
              <InHeader variant={variant}>
                <HeaderNav>
                  <HeaderNavDropdown label="Открыт">
                    <DropdownItems />
                  </HeaderNavDropdown>
                </HeaderNav>
              </InHeader>
            </Frame>
          </Opened>
        </Row>
        <Row>
          <Label>dropdown {variant} hover</Label>
          <Frame $height={60}>
            <InHeader variant={variant}>
              <HeaderNav
                data-vr-state="hover"
                data-vr-target=":scope > div > span"
              >
                <HeaderNavDropdown label="Наведение">
                  <DropdownItems />
                </HeaderNavDropdown>
                <HeaderNavLink
                  href="#active"
                  active
                  data-vr-state="hover"
                >
                  active hover
                </HeaderNavLink>
                <HeaderNavLink
                  href="#focus"
                  data-vr-state="focus-visible"
                >
                  focus-visible
                </HeaderNavLink>
              </HeaderNav>
            </InHeader>
          </Frame>
        </Row>
        <Row>
          <Label>nav link {variant}: as, className, style</Label>
          <InHeader variant={variant}>
            <HeaderNavLink
              as="button"
              className="custom-link"
              style={{ outline: '1px solid #ff8800' }}
              icon={<TariffIcon />}
            >
              as=&quot;button&quot;
            </HeaderNavLink>
            <HeaderNavLink>no href</HeaderNavLink>
          </InHeader>
        </Row>
      </React.Fragment>
    ))}
  </Page>
);

export const NavInMenuMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) => (
      <React.Fragment key={variant}>
        <Row>
          <Label>nav in menu {variant}</Label>
          <Opened click="nav > div > span">
            <Frame $width={340}>
              <InHeader
                variant={variant}
                inMenu
              >
                <MenuNav variant={variant} />
              </InHeader>
            </Frame>
          </Opened>
          <Frame $width={340}>
            <InHeader
              variant={variant}
              inMenu
            >
              <HeaderNav
                data-vr-state="hover"
                data-vr-target=":scope > a, :scope > div > span"
              >
                <HeaderNavDropdown label="Закрыт, наведение">
                  <DropdownItems />
                </HeaderNavDropdown>
                <HeaderNavLink href="#hover">Ссылка, наведение</HeaderNavLink>
              </HeaderNav>
            </InHeader>
          </Frame>
        </Row>
        <Row>
          <Label>user in menu {variant}</Label>
          <Frame $width={340}>
            <InHeader
              variant={variant}
              inMenu
            >
              <HeaderUser>
                <HeaderUserButton>Авторизация</HeaderUserButton>
              </HeaderUser>
            </InHeader>
          </Frame>
          <Opened click="[data-test='user-info'] > div">
            <Frame $width={340}>
              <InHeader
                variant={variant}
                inMenu
              >
                <HeaderUser>
                  <UserInfo />
                </HeaderUser>
              </InHeader>
            </Frame>
          </Opened>
        </Row>
      </React.Fragment>
    ))}
  </Page>
);

export const LangDropdownMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>closed, hover, focus-visible</Label>
      <Frame $height={40}>
        <LangDropdown />
      </Frame>
      <Frame $height={40}>
        <LangDropdown state="hover" />
      </Frame>
      <Frame $height={40}>
        <LangDropdown state="focus-visible" />
      </Frame>
    </Row>
    <Row>
      <Label>open</Label>
      <Opened click="button">
        <Frame
          $width={120}
          $height={200}
        >
          <LangDropdown />
        </Frame>
        <Frame
          $width={120}
          $height={200}
        >
          <HeaderLangDropdown
            lang="en"
            className="custom-lang"
            style={{ outline: '1px solid #ff8800' }}
            id="lang-id"
          >
            <HeaderLangDropdownList>
              <HeaderLangDropdownItem
                className="custom-item"
                style={{ color: '#ff8800' }}
              >
                ru
              </HeaderLangDropdownItem>
              <HeaderLangDropdownItem>en</HeaderLangDropdownItem>
            </HeaderLangDropdownList>
          </HeaderLangDropdown>
        </Frame>
      </Opened>
    </Row>
  </Page>
);

export const UserMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) => (
      <Row key={variant}>
        <Label>user {variant}</Label>
        <InHeader variant={variant}>
          <HeaderUser>
            <HeaderUserButton>Авторизация</HeaderUserButton>
          </HeaderUser>
          <HeaderUser>
            <HeaderUserButton
              variant="secondary"
              className="custom-button"
            >
              secondary
            </HeaderUserButton>
          </HeaderUser>
          <Frame $height={60}>
            <HeaderUser>
              <UserInfo />
            </HeaderUser>
          </Frame>
          <Frame
            $height={60}
            data-vr-state="hover"
            data-vr-target="[data-test='user-info'] > div"
          >
            <HeaderUser>
              <UserInfo />
            </HeaderUser>
          </Frame>
        </InHeader>
      </Row>
    ))}
    <Row>
      <Label>user info open</Label>
      <Opened click="[data-test='user-info'] > div">
        <Frame
          $width={260}
          $height={280}
        >
          <InHeader variant="main">
            <UserInfo />
          </InHeader>
        </Frame>
      </Opened>
    </Row>
  </Page>
);

export const ToggleButtonMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) => (
      <Row key={variant}>
        <Label>toggle {variant} (hidden on desktop)</Label>
        <InHeader variant={variant}>
          <HeaderMenuToggleButton aria-label="closed" />
          <HeaderMenuToggleButton
            isOpen
            aria-label="open"
          />
          <HeaderMenuToggleButton
            isOpen={false}
            aria-label="isOpen false"
          />
          <div
            data-vr-state="hover"
            data-vr-target="button"
          >
            <HeaderMenuToggleButton aria-label="hover" />
          </div>
        </InHeader>
        <HeaderProvider
          variant={variant}
          isMenuOpen
          setIsMenuOpen={noop}
        >
          <HeaderMenuToggleButton aria-label="menu open" />
        </HeaderProvider>
      </Row>
    ))}
  </Page>
);

const menuNavItems: MenuItems[] = [
  {
    id: 'products',
    label: 'Продукты',
    children: [
      {
        id: 'ai-tools',
        label: 'ИИ Инструменты',
        icon: <StarsIcon />,
        type: 'collapse',
        columns: 1,
        children: [
          {
            id: 'text',
            label: 'Генерация текста',
            description: 'Тексты любой сложности',
            icon: <TextGenerationIcon />,
            type: 'link',
            href: '#text',
          },
          { type: 'divider' },
          {
            id: 'image',
            label: 'Генерация изображений',
            icon: <ImageGenerationIcon />,
            type: 'link',
            href: '#image',
          },
          { type: 'divider' },
          {
            id: 'code',
            label: 'Генерация кода',
            description: 'Код на любом языке',
            icon: <CodeGenerationIcon />,
            type: 'button',
            onClick: noop,
          },
        ],
      },
      {
        id: 'easy-writer',
        label: 'Easy Writer',
        icon: <ArticleIcon />,
        type: 'collapse',
        columns: 2,
        children: [
          { id: 'poem', label: 'Поэма', type: 'link', href: '#poem' },
          { id: 'essay', label: 'Эссе', type: 'link', href: '#essay' },
          { id: 'speech', label: 'Доклад', type: 'link', href: '#speech' },
          { id: 'thesis', label: 'Реферат', type: 'link', href: '#thesis' },
        ],
      },
      { type: 'divider' },
      {
        id: 'dashboard',
        label: 'Дашборд',
        icon: <DashboardIcon />,
        type: 'link',
        href: '#dashboard',
        children: <Typography>Дочерние элементы ссылки</Typography>,
      },
      {
        id: 'settings',
        label: 'Настройки',
        icon: <SettingsIcon />,
        type: 'button',
        onClick: noop,
      },
    ],
  },
  {
    id: 'writer',
    label: 'Писателям',
    children: [
      {
        id: 'writer-columns',
        label: 'Две колонки',
        icon: <ArticleIcon />,
        type: 'collapse',
        columns: 2,
        height: 'fit',
        children: [
          { id: 'w-poem', label: 'Поэма', type: 'link', href: '#poem' },
          {
            id: 'w-essay',
            label: 'Эссе',
            description: 'Описание в две строки, чтобы было видно перенос',
            type: 'link',
            href: '#essay',
          },
          { type: 'divider' },
          { type: 'divider' },
          { id: 'w-speech', label: 'Доклад', type: 'link', href: '#speech' },
          { id: 'w-thesis', label: 'Реферат', type: 'button', onClick: noop },
        ],
      },
    ],
  },
  {
    id: 'links',
    label: 'Ссылки',
    children: [
      {
        id: 'link-children',
        label: 'Ссылка с детьми',
        icon: <ReferalIcon />,
        type: 'link',
        href: '#children',
        children: <Typography>Дочерние элементы ссылки</Typography>,
      },
    ],
  },
  { id: 'empty', label: 'Пусто', children: [] },
];

export const MenuNavMatrix: React.FC = () => (
  <Page>
    {[1, 2, 3].map((nth) => (
      <Row key={nth}>
        <Label>desktop, item {nth} open</Label>
        <Opened pointerDown={`ul > li:nth-child(${nth})`}>
          <Frame
            $width={1000}
            $height={nth === 3 ? 260 : 520}
            data-vr-state="hover"
            data-vr-target="a[data-test='Генерация текста'], a[data-test='Эссе'], a[data-test='Ссылка с детьми']"
          >
            <HeaderMenuNav
              isDesktop
              items={menuNavItems}
            />
          </Frame>
        </Opened>
      </Row>
    ))}
    <Row>
      <Label>desktop, closed</Label>
      <Frame $width={1000}>
        <HeaderMenuNav
          isDesktop
          items={menuNavItems}
        />
      </Frame>
    </Row>
    {[1, 2].map((nth) => (
      <Row key={nth}>
        <Label>not desktop, item {nth} open</Label>
        <Opened pointerDown={`ul > li:nth-child(${nth})`}>
          <Frame
            $width={700}
            $height={720}
            data-vr-state="hover"
            data-vr-target="button[data-test='Генерация кода']"
          >
            <HeaderMenuNav
              isDesktop={false}
              items={menuNavItems}
            />
          </Frame>
        </Opened>
      </Row>
    ))}
  </Page>
);

// The icons of a menu in the color of its text, as an app makes them.
const whiteIcon = { className: styles['white-icon'] };
const WhiteImagineIcon = part(Imagine2Icon)(whiteIcon);
const WhiteArticleIcon = part(ArticleIcon)(whiteIcon);
const WhiteTgIcon = part(TgCircleIcon)(whiteIcon);
const WhiteCoderIcon = part(CoderIcon)(whiteIcon);
const WhiteChatIcon = part(ActionChatIcon)(whiteIcon);
const WhiteStarIcon = part(StarIcon)(whiteIcon);
const FluxIcon = part(BlackForestLabsIcon)({ className: styles['flux-icon'] });
const EliteIcon: React.FC<IconProps> = (props) => (
  <StarGradientIcon
    {...props}
    {...{
      x1: '-0.0708662',
      x2: '17.9291',
      y1: '9',
      y2: '9',
      startColor: '#1C64F2',
      endColor: '#D41CF2',
      id: 'paint0_linear_10915_2302',
    }}
  />
);

const multiLevelConfig: TMenuItem[] = [
  {
    accordion_title: 'Модели',
    children: [
      {
        title: 'Текст',
        icon: TextGenerationIcon,
        children: [
          {
            title: 'ChatGPT',
            sub_title: 'OpenAI',
            description: 'Описание модели',
            path: '#chatgpt',
            icon: WhiteImagineIcon,
          },
          {
            title: 'Claude',
            sub_title: 'Anthropic',
            path: '#claude',
            icon: WhiteArticleIcon,
          },
          {
            title: 'Gemini',
            sub_title: 'Google',
            path: '#gemini',
            icon: WhiteTgIcon,
          },
          {
            title: 'Llama',
            sub_title: 'Meta',
            path: '#llama',
            icon: WhiteCoderIcon,
          },
        ],
      },
      {
        title: 'Изображения',
        icon: ImageGenerationIcon,
        children: [
          {
            title: 'Flux',
            sub_title: 'Black Forest Labs',
            path: '#flux',
            icon: FluxIcon,
          },
          {
            title: 'Midjourney',
            description: 'Описание модели',
            path: '#midjourney',
            icon: WhiteChatIcon,
          },
          {
            title: 'DALL·E',
            path: '#dalle',
            icon: EliteIcon,
          },
        ],
      },
      { title: 'Ссылка без детей', path: '#link', icon: CodeGenerationIcon },
    ],
  },
  {
    accordion_title: 'Тарифы',
    linkIcon_hidden: true,
    children: [
      {
        title: 'Тарифы',
        path: '#plans',
        icon: WhiteStarIcon,
      },
      { title: 'Без иконки', path: '#none' },
    ],
  },
  { accordion_title: 'Пусто', children: [] },
];

export const MultilevelMenuMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>closed</Label>
      <Frame $width={1220}>
        <MultilevelMenu config={multiLevelConfig} />
      </Frame>
    </Row>
    <Row>
      <Label>first open, its first item</Label>
      <Opened click="nav > ul > li:nth-child(1) > button">
        <Frame
          $width={1220}
          $height={560}
          data-vr-state="hover"
          data-vr-target="li[data-test='Claude'], li[data-test='Ссылка без детей'] > a"
        >
          <MultilevelMenu config={multiLevelConfig} />
        </Frame>
      </Opened>
    </Row>
    <Row>
      <Label>first open, its second item (two columns)</Label>
      <Opened
        click="nav > ul > li:nth-child(1) > button"
        mouseOver="li[data-test='Изображения'] > div"
      >
        <Frame
          $width={1220}
          $height={560}
        >
          <MultilevelMenu config={multiLevelConfig} />
        </Frame>
      </Opened>
    </Row>
    <Row>
      <Label>second open (link icons hidden)</Label>
      <Opened click="nav > ul > li:nth-child(2) > button">
        <Frame
          $width={1220}
          $height={300}
          data-vr-state="hover"
          data-vr-target="li[data-test='Тарифы'] > a"
        >
          <MultilevelMenu config={multiLevelConfig} />
        </Frame>
      </Opened>
    </Row>
  </Page>
);

const FooterLink = part(FooterNavLink)({ className: styles['footer-link'] });

export const FooterMatrix: React.FC = () => (
  <Page>
    <Footer
      logo={
        <FooterLogoLink href="#home">
          <Logo />
        </FooterLogoLink>
      }
      nav={
        <FooterNav>
          <FooterText>
            ООО «Ботхаб» ОГРН 1236300016259
            <br />© @BotHub 2023
          </FooterText>
          <FooterNavLink href="#agreement">
            Пользовательское соглашение
          </FooterNavLink>
          <FooterLink href="#policy">
            {'styled(FooterNavLink)\nв две строки'}
          </FooterLink>
        </FooterNav>
      }
      className="custom-footer"
      id="footer-id"
    >
      <FooterColumn>
        <FooterColumnLabel>Информация</FooterColumnLabel>
        <FooterNav>
          <FooterNavLink href="#main">Главная страница</FooterNavLink>
          <FooterNavLink
            href="#plans"
            data-vr-state="hover"
          >
            Тарифы (hover)
          </FooterNavLink>
          <FooterNavLink>Без href</FooterNavLink>
          <FooterNavLink
            as="button"
            data-vr-state="focus-visible"
          >
            as=&quot;button&quot;
          </FooterNavLink>
        </FooterNav>
      </FooterColumn>
      <FooterColumn>
        <FooterColumnLabel>Контакты</FooterColumnLabel>
        <FooterNav>
          <FooterNavLink href="#tg">
            <TgCircleIcon />
            @bothub_chat
          </FooterNavLink>
          <FooterNavLink
            href="#bot"
            data-vr-state="hover"
          >
            <BotCircleIcon />
            @bothub_chat_bot (hover)
          </FooterNavLink>
          <FooterNavLink href="#email">
            <EmailCircleIcon />
            email@bothub.chat
          </FooterNavLink>
        </FooterNav>
      </FooterColumn>
      <FooterColumn>
        <FooterLogoLink
          as="span"
          data-vr-state="hover"
        >
          <Logo size={20} />
        </FooterLogoLink>
        <FooterColumnLabel variant="body-s-medium">
          Колонка с логотипом
        </FooterColumnLabel>
        <FooterText component="p">Текст колонки</FooterText>
      </FooterColumn>
      <FooterColumn>
        <FooterColumnLabel>Пятая колонка</FooterColumnLabel>
      </FooterColumn>
      <FooterColumn>
        <FooterColumnLabel>Шестая колонка</FooterColumnLabel>
      </FooterColumn>
    </Footer>
    <Footer />
  </Page>
);

const footerMobileProps = {
  onMenuClick: noop,
  onChatsClick: noop,
  onAddChatClick: noop,
  onSettingsClick: noop,
  onUserClick: noop,
};

/** FooterMobile is shown on the dashboard mobile range only (375 px). */
export const FooterMobileMatrix: React.FC = () => (
  <Page>
    {(['menu', 'chats', 'settings', null] as const).map((activeButton) => (
      <Row key={String(activeButton)}>
        <Label>activeButton={String(activeButton)}</Label>
        <FooterMobile
          {...footerMobileProps}
          activeButton={activeButton}
        />
      </Row>
    ))}
    <Row>
      <Label>hover, active</Label>
      <div
        style={{ width: '100%' }}
        data-vr-state="hover"
        data-vr-target="button:nth-of-type(1), button:nth-of-type(3)"
      >
        <FooterMobile {...footerMobileProps} />
      </div>
      <div
        style={{ width: '100%' }}
        data-vr-state="hover active"
        data-vr-target="button:nth-of-type(2), button:nth-of-type(4)"
      >
        <FooterMobile {...footerMobileProps} />
      </div>
    </Row>
    <Row>
      <Label>isPreset</Label>
      <Stage $height={120}>
        <FooterMobile
          {...footerMobileProps}
          isPreset
        />
      </Stage>
    </Row>
  </Page>
);

const OverriddenLogoLink = part(HeaderLogoLink)({
  className: styles['overridden-logo-link'],
});

const OverriddenNavLink = part(HeaderNavLink)({
  className: styles['overridden-nav-link'],
});

const OverriddenFooterColumn = part(FooterColumn)({
  className: styles['overridden-footer-column'],
});

/** The parts apps render themselves and the overrides they write. */
export const PartsMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>HeaderLogoLink</Label>
      <HeaderLogoLink href="#logo">
        <Logo />
      </HeaderLogoLink>
      <HeaderLogoLink
        href="#logo"
        data-vr-state="hover"
      >
        <Logo />
      </HeaderLogoLink>
      <HeaderLogoLink as="span">
        <Logo />
      </HeaderLogoLink>
      <OverriddenLogoLink href="#logo">
        <Logo />
      </OverriddenLogoLink>
      <InHeader variant="dashboard">
        <OverriddenNavLink
          href="#nav"
          icon={<CoderIcon />}
        >
          styled(HeaderNavLink)
        </OverriddenNavLink>
      </InHeader>
    </Row>
    <Row>
      <Label>footer parts</Label>
      <Footer logo="main column">
        <OverriddenFooterColumn>
          <FooterColumnLabel>styled(FooterColumn)</FooterColumnLabel>
          <FooterText>text</FooterText>
        </OverriddenFooterColumn>
      </Footer>
    </Row>
  </Page>
);

const NestedContent: React.FC = () => (
  <Page>
    <Stage>
      <Header {...headerProps('main')} />
    </Stage>
    <Stage>
      <Header {...headerProps('dashboard')} />
    </Stage>
    <Opened click="nav > div > span, button">
      <Frame
        $width={720}
        $height={420}
      >
        <InHeader variant="main">
          <HeaderNav>
            <HeaderNavDropdown label="Открыт">
              <DropdownItems />
            </HeaderNavDropdown>
          </HeaderNav>
          <LangDropdown />
        </InHeader>
      </Frame>
    </Opened>
    <Footer logo={logo}>
      <FooterColumn>
        <FooterColumnLabel>Колонка</FooterColumnLabel>
        <FooterNav>
          <FooterNavLink href="#link">Ссылка</FooterNavLink>
        </FooterNav>
      </FooterColumn>
    </Footer>
    <FooterMobile {...footerMobileProps} />
  </Page>
);

/** The same parts under a nested ThemeProvider of a custom theme. */
export const NestedTheme: React.FC = () => {
  const theme = useTheme();
  const customTheme: Theme = {
    ...theme,
    scheme: 'custom',
    colors: {
      ...theme.colors,
      accent: {
        ...theme.colors.accent,
        primary: '#ff8800',
        primaryLight: '#ffbd2e',
      },
      base: { ...theme.colors.base, black: '#0a1f14', white: '#e6fff2' },
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#87CEAC',
        gray2: '#2f5d47',
        gray3: '#3ad17a',
        gray4: '#16352a',
      },
    },
  };

  return (
    <ThemeProvider
      scheme="custom"
      customTheme={customTheme}
    >
      <NestedContent />
    </ThemeProvider>
  );
};
