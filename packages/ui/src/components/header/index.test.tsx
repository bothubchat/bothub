import { describe, test, expect, afterEach, vi } from 'vitest';
import React, { useState } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { ThemeProvider } from '@/ui/theme';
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
  HeaderUserInfoItem,
  HeaderUserInfoList,
  HeaderVariant,
  MenuItems,
  MultilevelMenu,
} from './index';
import { headerMenuOpenAttribute } from './menu/body-lock';
import type { TMenuItem } from './multi-level-menu/types';

const countListeners = (
  spy: ReturnType<typeof vi.spyOn>,
  types: string[],
): number =>
  spy.mock.calls.filter(([type]: unknown[]) => types.includes(type as string))
    .length;

const langNode = (
  <HeaderLangDropdown lang="ru">
    <HeaderLangDropdownList>
      <HeaderLangDropdownItem>ru</HeaderLangDropdownItem>
      <HeaderLangDropdownItem>en</HeaderLangDropdownItem>
    </HeaderLangDropdownList>
  </HeaderLangDropdown>
);

describe('Header', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test('closed dropdowns do not listen to the document and the window', () => {
    const documentSpy = vi.spyOn(document, 'addEventListener');
    const windowSpy = vi.spyOn(window, 'addEventListener');

    customRender(
      <Header
        logo={<span>logo</span>}
        nav={
          <HeaderNav>
            <HeaderNavDropdown label="Section">
              <a href="/">Item</a>
            </HeaderNavDropdown>
          </HeaderNav>
        }
        lang={langNode}
        user={
          <HeaderUser>
            <HeaderUserInfo
              avatar={<span>A</span>}
              name="User"
              tokens="1000"
            >
              <HeaderUserInfoItem icon={<span />}>Item</HeaderUserInfoItem>
            </HeaderUserInfo>
          </HeaderUser>
        }
      />,
    );

    expect(
      countListeners(documentSpy, ['click', 'mousedown', 'touchstart']),
    ).toBe(0);
    expect(countListeners(windowSpy, ['blur'])).toBe(0);
  });

  test('lang dropdown renders its items only while open', async () => {
    customRender(langNode);

    expect(screen.queryByText('en')).toBeNull();

    fireEvent.click(screen.getByText('ru'));
    expect(screen.getByText('en')).not.toBeNull();

    fireEvent.mouseDown(document.body);
    await waitFor(() => expect(screen.queryByText('en')).toBeNull());
  });

  test('lang dropdown closes on window blur', async () => {
    customRender(langNode);

    fireEvent.click(screen.getByText('ru'));
    expect(screen.getByText('en')).not.toBeNull();

    act(() => {
      window.dispatchEvent(new FocusEvent('blur'));
    });
    await waitFor(() => expect(screen.queryByText('en')).toBeNull());
  });

  test('nav dropdown inside the menu stays open on an outside click', () => {
    customRender(
      <HeaderMenuProvider isInMenu>
        <HeaderNavDropdown label="Section">
          <a href="/">Item</a>
        </HeaderNavDropdown>
      </HeaderMenuProvider>,
    );

    fireEvent.click(screen.getByText('Section'));
    expect(screen.getByText('Item')).not.toBeNull();

    fireEvent.mouseDown(document.body);
    expect(screen.getByText('Item')).not.toBeNull();
  });

  test('menu open state can switch between controlled and uncontrolled', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const onOpen = vi.fn();

    const Host = () => {
      const [open, setOpen] = useState<boolean | undefined>(undefined);

      return (
        <>
          <button
            type="button"
            onClick={() => setOpen(false)}
          >
            control
          </button>
          <Header
            open={open}
            onOpen={onOpen}
            menuToggleAriaLabel="menu"
          />
        </>
      );
    };

    customRender(<Host />);

    fireEvent.click(screen.getAllByLabelText('menu')[0]);
    expect(onOpen).toHaveBeenLastCalledWith(true);

    fireEvent.click(screen.getByText('control'));
    fireEvent.click(screen.getAllByLabelText('menu')[0]);
    expect(onOpen).toHaveBeenLastCalledWith(true);
  });
});

describe('HeaderMenuNav', () => {
  afterEach(() => {
    cleanup();
  });

  test('does not render "0" for a parent without children', async () => {
    const items: MenuItems[] = [{ id: 'empty', label: 'Empty', children: [] }];

    const { container } = customRender(
      <HeaderMenuNav
        items={items}
        isDesktop
      />,
    );

    fireEvent.mouseEnter(screen.getByText('Empty'));
    await act(async () => {
      await new Promise((resolve) => {
        setTimeout(resolve, 100);
      });
    });

    expect(container.textContent).toBe('Empty');
  });

  test('keeps divider nodes between renders', async () => {
    const items: MenuItems[] = [
      {
        id: 'parent',
        label: 'Parent',
        children: [
          { id: 'a', label: 'A', type: 'link', href: '/a' },
          { type: 'divider' },
          { id: 'b', label: 'B', type: 'link', href: '/b' },
        ],
      },
    ];

    customRender(
      <HeaderMenuNav
        items={items}
        isDesktop
      />,
    );

    fireEvent.mouseEnter(screen.getByText('Parent'));
    await waitFor(() => expect(screen.getByText('A')).not.toBeNull());

    const link = screen.getByText('A').closest('a')!;
    const divider = link.nextElementSibling;

    fireEvent.mouseEnter(screen.getByText('B').closest('a')!);
    expect(link.nextElementSibling).toBe(divider);
  });
});

describe('MultilevelMenu', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders an accordion without children', () => {
    customRender(
      <MultilevelMenu config={[{ accordion_title: 'Empty', children: [] }]} />,
    );

    expect(screen.getByText('Empty')).not.toBeNull();
  });
});

const noop = () => {};

/** A header context without a Header around, inside its menu or not. */
const inHeader = (
  ui: React.ReactNode,
  { variant = 'main', inMenu = false, setIsMenuOpen = noop } = {} as {
    variant?: HeaderVariant;
    inMenu?: boolean;
    setIsMenuOpen?: () => void;
  },
) => (
  <HeaderProvider
    variant={variant}
    isMenuOpen={false}
    setIsMenuOpen={setIsMenuOpen}
  >
    <HeaderMenuProvider isInMenu={inMenu}>{ui}</HeaderMenuProvider>
  </HeaderProvider>
);

const classList = (element: Element | null) =>
  Array.from(element?.classList ?? []).filter((name) => name.startsWith('bh-'));

describe('Header classes', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test('the variant is a class of the header and of its content', () => {
    (['main', 'dashboard', 'admin'] as const).forEach((variant) => {
      const { container } = customRender(<Header variant={variant} />);
      const header = container.querySelector('header')!;
      const content = header.firstElementChild!;
      const headerContainer = content.firstElementChild!;
      const variantClass = variant === 'main' ? 'main' : 'dashboard';

      expect(header.getAttribute('class')).toBe(
        [
          'bh-header',
          `bh-header__${variantClass}`,
          variant === 'admin' && 'bh-header__admin',
        ]
          .filter(Boolean)
          .join(' '),
      );
      expect(content.getAttribute('class')).toBe(
        [
          'bh-header__content',
          `bh-header__content-${variantClass}`,
          variant === 'admin' && 'bh-header__content-admin',
        ]
          .filter(Boolean)
          .join(' '),
      );
      // The container is a Container, disabled for the dashboard.
      expect(headerContainer.getAttribute('class')).toBe(
        variant === 'dashboard'
          ? 'bh-header__container'
          : 'bh-container bh-header__container',
      );
      const [desktop, tablet, mobile] = Array.from(headerContainer.children);
      expect(desktop.getAttribute('class')).toBe(
        'bh-header__container-content bh-header__container-content-desktop',
      );
      // On mobile an admin header shows its tablet layout.
      expect(tablet.getAttribute('class')).toBe(
        variant === 'admin'
          ? 'bh-header__container-content bh-header__container-content-tablet bh-header__container-content-mobile'
          : 'bh-header__container-content bh-header__container-content-tablet',
      );
      expect(mobile.getAttribute('class')).toBe(
        variant === 'admin'
          ? 'bh-header__container-content'
          : 'bh-header__container-content bh-header__container-content-mobile',
      );
      expect(classList(desktop.firstElementChild)).toEqual(['bh-header__left']);
      expect(classList(desktop.lastElementChild)).toEqual(['bh-header__right']);
      expect(classList(mobile.firstElementChild)).toEqual([
        'bh-header__center',
      ]);
      // Only a fixed main header takes its space in the page.
      expect(
        container.querySelector(':scope > .bh-header__offset') !== null,
      ).toBe(variant === 'main');
      cleanup();
    });
  });

  test('passes className, style, id, ref and DOM props to the header', () => {
    const ref = React.createRef<HTMLElement>();
    const { container } = customRender(
      <Header
        ref={ref}
        variant="dashboard"
        className="custom"
        style={{ opacity: 0.5 }}
        id="header"
        data-testid="header"
        onPointerEnter={noop}
      />,
    );
    const header = container.querySelector('header')!;

    expect(ref.current).toBe(header);
    expect(header.getAttribute('class')).toBe(
      'bh-header bh-header__dashboard custom',
    );
    expect(header.style.opacity).toBe('0.5');
    expect(header).toHaveAttribute('id', 'header');
    expect(header).toHaveAttribute('data-testid', 'header');
  });

  test('`as` changes the element', () => {
    const { container } = customRender(
      <Header
        as="div"
        className="custom"
      />,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('DIV');
    expect(root.className).toBe('bh-header bh-header__main custom');
    expect(root).not.toHaveAttribute('as');
  });

  test('the menu: classes of the variant', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const render = (props: React.ComponentProps<typeof Header>) =>
      customRender(
        <Header
          nav={<span>nav</span>}
          {...props}
        />,
      ).container;

    expect(render({}).querySelector('.bh-header-menu')).toBeNull();
    cleanup();

    const main = render({ open: true });
    const menu = main.querySelector('.bh-header-menu')!;
    expect(menu.getAttribute('class')).toBe('bh-header-menu');
    expect(menu.firstElementChild!.getAttribute('class')).toBe(
      'bh-header-menu__content bh-header-menu__content-main',
    );
    // The nav inside is in the menu.
    expect(menu.textContent).toBe('nav');
    cleanup();

    expect(
      render({ open: true, variant: 'dashboard' })
        .querySelector('.bh-header-menu')!
        .firstElementChild!.getAttribute('class'),
    ).toBe(
      'bh-header-menu__content bh-header-menu__content-dashboard bh-header-menu__content-not-preset',
    );
    cleanup();

    expect(
      render({ open: true, variant: 'dashboard', isPreset: true })
        .querySelector('.bh-header-menu')!
        .firstElementChild!.getAttribute('class'),
    ).toBe('bh-header-menu__content bh-header-menu__content-dashboard');
  });

  test('an open menu locks the page scroll until the last one closes', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const isLocked = () => document.body.hasAttribute(headerMenuOpenAttribute);
    const element = (first: boolean, second: boolean) => (
      <ThemeProvider>
        <Header open={first} />
        <Header open={second} />
      </ThemeProvider>
    );

    const { rerender, unmount } = render(element(false, false));
    expect(isLocked()).toBe(false);
    rerender(element(true, true));
    expect(isLocked()).toBe(true);
    rerender(element(false, true));
    expect(isLocked()).toBe(true);
    // Unmounted while open: the page scrolls again.
    unmount();
    expect(isLocked()).toBe(false);
  });

  test('the toggle button is a Button with its class and a burger icon', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    customRender(<Header menuToggleAriaLabel="menu" />);
    const [button] = screen.getAllByLabelText('menu');
    const icon = button.querySelector('.bh-header-menu-toggle-button-icon')!;

    expect(button).toHaveClass('bh-button', 'bh-header-menu-toggle-button');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(icon.getAttribute('class')).toBe(
      'bh-header-menu-toggle-button-icon',
    );
    expect(
      Array.from(icon.children).map((line) => line.getAttribute('class')),
    ).toEqual(Array(3).fill('bh-header-menu-toggle-button-icon__line'));

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(icon.getAttribute('class')).toBe(
      'bh-header-menu-toggle-button-icon bh-header-menu-toggle-button-icon__open',
    );
  });

  test('a tablet toggle button follows `isOpen` and calls onTabletOpen', () => {
    const onTabletOpen = vi.fn();
    customRender(
      inHeader(
        <HeaderMenuToggleButton
          isOpen
          onTabletOpen={onTabletOpen}
          aria-label="tablet"
        />,
      ),
    );
    const button = screen.getByLabelText('tablet');

    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button.firstElementChild).toHaveClass(
      'bh-header-menu-toggle-button-icon__open',
    );
    fireEvent.click(button);
    expect(onTabletOpen).toHaveBeenCalledTimes(1);
  });
});

describe('HeaderNav classes', () => {
  afterEach(() => {
    cleanup();
  });

  test('the nav: bar or in the menu, by variant', () => {
    const cases: [HeaderVariant, boolean, string][] = [
      [
        'main',
        false,
        'bh-header-nav bh-header-nav__bar bh-header-nav__bar-main',
      ],
      ['dashboard', false, 'bh-header-nav bh-header-nav__bar'],
      [
        'main',
        true,
        'bh-header-nav bh-header-nav__in-menu bh-header-nav__in-menu-main',
      ],
      [
        'dashboard',
        true,
        'bh-header-nav bh-header-nav__in-menu bh-header-nav__in-menu-dashboard',
      ],
    ];
    cases.forEach(([variant, inMenu, className]) => {
      const { container } = customRender(
        inHeader(<HeaderNav className="custom" />, { variant, inMenu }),
      );
      expect(container.querySelector('nav')!.getAttribute('class')).toBe(
        `${className} custom`,
      );
      cleanup();
    });
  });

  test('nav links: by variant, in the menu and active', () => {
    const cases: [HeaderVariant, boolean, boolean, string][] = [
      [
        'main',
        false,
        false,
        'bh-header-nav-link bh-header-nav-link__bar bh-header-nav-link__main',
      ],
      ['main', true, false, 'bh-header-nav-link bh-header-nav-link__main'],
      [
        'dashboard',
        false,
        false,
        'bh-header-nav-link bh-header-nav-link__bar bh-header-nav-link__dashboard bh-header-nav-link__dashboard-inactive',
      ],
      [
        'dashboard',
        true,
        true,
        'bh-header-nav-link bh-header-nav-link__bar bh-header-nav-link__dashboard bh-header-nav-link__dashboard-active',
      ],
    ];
    cases.forEach(([variant, inMenu, active, className]) => {
      customRender(
        inHeader(
          <HeaderNavLink
            href="#link"
            active={active}
          >
            Link
          </HeaderNavLink>,
          { variant, inMenu },
        ),
      );
      expect(screen.getByText('Link').getAttribute('class')).toBe(className);
      cleanup();
    });
  });

  test('a nav link renders `as`, `to`, its icon and closes the menu', () => {
    const setIsMenuOpen = vi.fn();
    const onClick = vi.fn();
    const Router: React.FC<React.ComponentProps<'a'> & { to?: string }> = ({
      to,
      ...props
    }) => (
      <a
        {...props}
        href={to}
        data-router
      >
        {props.children}
      </a>
    );
    customRender(
      inHeader(
        <HeaderNavLink
          as={Router}
          to="/route"
          icon={<i data-testid="icon" />}
          className="custom"
          style={{ opacity: 0.5 }}
          onClick={onClick}
        >
          Link
        </HeaderNavLink>,
        { setIsMenuOpen },
      ),
    );
    const link = screen.getByText('Link');

    expect(link).toHaveAttribute('data-router');
    expect(link).toHaveAttribute('href', '/route');
    expect(link).toHaveClass('bh-header-nav-link', 'custom');
    expect(link.style.opacity).toBe('0.5');
    expect(
      screen.getByTestId('icon').parentElement!.getAttribute('class'),
    ).toBe('bh-header-nav-link__icon');
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(setIsMenuOpen).toHaveBeenCalledWith(false);
  });

  test('a dropdown head is a nav link with its classes on top', () => {
    (['main', 'dashboard'] as const).forEach((variant) => {
      customRender(
        inHeader(
          <HeaderNavDropdown label="Section">
            <a href="/">Item</a>
          </HeaderNavDropdown>,
          { variant },
        ),
      );
      const head = screen.getByText('Section');
      const root = head.parentElement!;
      const arrow = head.querySelector('svg')!;

      expect(head.tagName).toBe('SPAN');
      expect(root.getAttribute('class')).toBe('bh-header-nav-dropdown');
      expect(classList(head)).toEqual([
        ...(variant === 'main'
          ? [
              'bh-header-nav-link',
              'bh-header-nav-link__bar',
              'bh-header-nav-link__main',
            ]
          : [
              'bh-header-nav-link',
              'bh-header-nav-link__bar',
              'bh-header-nav-link__dashboard',
              'bh-header-nav-link__dashboard-inactive',
            ]),
        'bh-header-nav-dropdown__head',
        'bh-header-nav-dropdown__head-inactive',
      ]);
      expect(arrow).toHaveClass('bh-icon', 'bh-header-nav-dropdown__arrow');
      expect(arrow.style.transform).toBe('rotateZ(0)');

      fireEvent.click(head);

      expect(head).toHaveClass('bh-header-nav-dropdown__head-active');
      expect(head).not.toHaveClass('bh-header-nav-dropdown__head-inactive');
      expect(arrow.style.transform).toBe('rotateZ(-180deg)');
      expect(
        screen.getByText('Item').parentElement!.getAttribute('class'),
      ).toBe('bh-header-nav-dropdown__body bh-header-nav-dropdown__body-bar');
      cleanup();
    });
  });

  test('inside the menu the dropdown is full width', () => {
    customRender(
      inHeader(
        <HeaderNavDropdown label="Section">
          <a href="/">Item</a>
        </HeaderNavDropdown>,
        { inMenu: true },
      ),
    );
    const head = screen.getByText('Section');
    fireEvent.click(head);

    expect(head.parentElement!.getAttribute('class')).toBe(
      'bh-header-nav-dropdown bh-header-nav-dropdown__root-in-menu',
    );
    expect(head).toHaveClass('bh-header-nav-dropdown__head-in-menu');
    expect(screen.getByText('Item').parentElement!.getAttribute('class')).toBe(
      'bh-header-nav-dropdown__body bh-header-nav-dropdown__body-in-menu',
    );
  });

  test('dropdown items: their parts, `as` and closing the dropdown', async () => {
    const Router: React.FC<React.ComponentProps<'a'>> = ({
      children,
      ...props
    }) => (
      <a
        {...props}
        data-router
      >
        {children}
      </a>
    );
    customRender(
      inHeader(
        <HeaderNavDropdown label="Section">
          <HeaderNavDropdownList data-testid="list">
            <HeaderNavDropdownItem
              as={Router}
              href="/item"
              icon={<i />}
              title="Title"
              text="Text"
              className="custom"
            />
          </HeaderNavDropdownList>
        </HeaderNavDropdown>,
      ),
    );
    fireEvent.click(screen.getByText('Section'));
    const title = screen.getByText('Title');
    const item = title.closest('a')!;

    expect(screen.getByTestId('list')).toHaveClass(
      'bh-header-nav-dropdown__list',
    );
    expect(item).toHaveAttribute('data-router');
    expect(item.getAttribute('class')).toBe(
      'bh-header-nav-dropdown-item custom',
    );
    expect(classList(item.firstElementChild)).toEqual([
      'bh-header-nav-dropdown-item__content',
    ]);
    expect(title).toHaveClass(
      'bh-typography',
      'bh-typography__body-m-medium',
      'bh-header-nav-dropdown-item__title',
    );
    expect(screen.getByText('Text')).toHaveClass(
      'bh-header-nav-dropdown-item__text',
    );

    fireEvent.click(item);
    await waitFor(() => expect(screen.queryByText('Title')).toBeNull());
  });
});

describe('HeaderLangDropdown classes', () => {
  afterEach(() => {
    cleanup();
  });

  test('the toggler, its parts and the content while open', () => {
    const ref = React.createRef<HTMLDivElement>();
    customRender(
      <HeaderLangDropdown
        ref={ref}
        lang="ru"
        className="custom"
        data-testid="lang"
      >
        <HeaderLangDropdownList>
          <HeaderLangDropdownItem className="item">en</HeaderLangDropdownItem>
        </HeaderLangDropdownList>
      </HeaderLangDropdown>,
    );
    const root = screen.getByTestId('lang');
    const toggler = root.querySelector('button')!;
    const [icon, text, arrow] = Array.from(toggler.children) as HTMLElement[];

    // The dropdown keeps its own ref.
    expect(ref.current).toBeNull();
    expect(root.getAttribute('class')).toBe('custom');
    expect(toggler.getAttribute('class')).toBe(
      'bh-header-lang-dropdown__toggler',
    );
    expect(icon).toHaveClass(
      'bh-icon',
      'bh-header-lang-dropdown__toggler-icon',
    );
    expect(icon).toHaveAttribute('width', '18');
    expect(text).toHaveClass(
      'bh-typography',
      'bh-header-lang-dropdown__toggler-text',
    );
    expect(arrow).toHaveClass(
      'bh-icon',
      'bh-header-lang-dropdown__toggler-arrow',
    );
    expect(arrow).toHaveAttribute('width', '16');

    fireEvent.click(toggler);

    expect(toggler.getAttribute('class')).toBe(
      'bh-header-lang-dropdown__toggler bh-header-lang-dropdown__toggler-open',
    );
    const item = screen.getByText('en');
    expect(item.getAttribute('class')).toBe(
      'bh-header-lang-dropdown-item item',
    );
    expect(classList(item.parentElement)).toEqual([
      'bh-header-lang-dropdown__list',
    ]);
    expect(item.parentElement!.parentElement!.getAttribute('class')).toBe(
      'bh-header-lang-dropdown__content bh-header-lang-dropdown__content-open',
    );

    fireEvent.click(item);
    expect(toggler).not.toHaveClass('bh-header-lang-dropdown__toggler-open');
  });
});

describe('HeaderUser classes', () => {
  afterEach(() => {
    cleanup();
  });

  test('the user: in the bar or in the menu, by variant', () => {
    const cases: [HeaderVariant, boolean, string][] = [
      ['main', false, 'bh-header-user bh-header-user__bar-main'],
      ['dashboard', false, 'bh-header-user bh-header-user__bar-dashboard'],
      [
        'main',
        true,
        'bh-header-user bh-header-user__in-menu bh-header-user__in-menu-main',
      ],
      [
        'dashboard',
        true,
        'bh-header-user bh-header-user__in-menu bh-header-user__in-menu-dashboard',
      ],
    ];
    cases.forEach(([variant, inMenu, className]) => {
      customRender(
        inHeader(
          <HeaderUser>
            <HeaderUserButton className="custom">Sign in</HeaderUserButton>
          </HeaderUser>,
          { variant, inMenu },
        ),
      );
      const button = screen.getByRole('button');

      expect(button.parentElement!.getAttribute('class')).toBe(className);
      expect(button).toHaveClass(
        'bh-button',
        'bh-header-user-button',
        'custom',
      );
      // Full width in the menu only.
      expect(button.classList.contains('bh-button__full-width')).toBe(inMenu);
      cleanup();
    });
  });

  test('the user info: its parts, the width of the head when open', async () => {
    const onClick = vi.fn();
    customRender(
      inHeader(
        <HeaderUserInfo
          avatar={<i />}
          name="User"
          tokens="1000"
        >
          <HeaderUserInfoList data-testid="list">
            <HeaderUserInfoItem
              icon={<i />}
              href="/profile"
              className="custom"
              onClick={onClick}
            >
              Profile
            </HeaderUserInfoItem>
          </HeaderUserInfoList>
        </HeaderUserInfo>,
      ),
    );
    const root = document.querySelector('[data-test="user-info"]')!;
    const head = root.firstElementChild as HTMLElement;
    const [info, arrow] = Array.from(head.children);

    expect(root.getAttribute('class')).toBe('bh-header-user-info');
    expect(head.getAttribute('class')).toBe('bh-header-user-info__head');
    expect(info.getAttribute('class')).toBe('bh-header-user-info__info');
    expect(info.lastElementChild!.getAttribute('class')).toBe(
      'bh-header-user-info__info-text',
    );
    expect(screen.getByText('User')).toHaveClass(
      'bh-typography__body-s-medium',
    );
    expect(screen.getByText('1000')).toHaveClass(
      'bh-typography__body-xs-regular',
    );
    expect(arrow).toHaveClass('bh-icon', 'bh-header-user-info__arrow');

    vi.spyOn(head, 'getBoundingClientRect').mockReturnValue({
      width: 210,
    } as DOMRect);
    fireEvent.click(head);

    const list = screen.getByTestId('list');
    const body = list.parentElement!;
    expect(classList(list)).toEqual(['bh-header-user-info__list']);
    expect(body.getAttribute('class')).toBe(
      'bh-header-user-info__body bh-header-user-info__body-bar',
    );
    expect(body.style.width).toBe('210px');
    const item = screen.getByText('Profile').closest('a')!;
    expect(item.getAttribute('class')).toBe('bh-header-user-info-item custom');
    expect(item).toHaveAttribute('href', '/profile');
    expect(classList(item.firstElementChild)).toEqual([
      'bh-header-user-info-item__content',
    ]);

    fireEvent.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText('Profile')).toBeNull());
  });

  test('inside the menu the user info is full width, its body in the flow', () => {
    customRender(
      inHeader(
        <HeaderUserInfo
          avatar={<i />}
          name="User"
          tokens="1000"
        >
          <span>child</span>
        </HeaderUserInfo>,
        { inMenu: true },
      ),
    );
    const root = document.querySelector('[data-test="user-info"]')!;
    fireEvent.click(root.firstElementChild!);

    expect(root.getAttribute('class')).toBe(
      'bh-header-user-info bh-header-user-info__root-in-menu',
    );
    expect(root.firstElementChild!.getAttribute('class')).toBe(
      'bh-header-user-info__head bh-header-user-info__head-in-menu',
    );
    expect(screen.getByText('child').parentElement!.getAttribute('class')).toBe(
      'bh-header-user-info__body',
    );
  });
});

describe('HeaderMenuNav classes', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  const items: MenuItems[] = [
    {
      id: 'parent',
      label: 'Parent',
      children: [
        {
          id: 'two',
          label: 'Two columns',
          type: 'collapse',
          columns: 2,
          height: 'fit',
          children: [
            { id: 'a', label: 'A', type: 'link', href: '/a', description: 'D' },
            { id: 'b', label: 'B', type: 'button', onClick: noop },
          ],
        },
        {
          id: 'three',
          label: 'Three columns',
          type: 'collapse',
          columns: 3 as 2,
          children: [{ id: 'c', label: 'C', type: 'link', href: '/c' }],
        },
        { id: 'link', label: 'Link', type: 'link', href: '/link' },
      ],
    },
  ];

  const open = async (isDesktop: boolean) => {
    vi.useFakeTimers();
    const view = customRender(
      <HeaderMenuNav
        items={items}
        isDesktop={isDesktop}
      />,
    );
    fireEvent.pointerDown(screen.getByText('Parent'));
    await act(async () => {
      vi.advanceTimersByTime(100);
    });
    return view;
  };

  test('the parts on desktop, open', async () => {
    const { container } = await open(true);
    const root = container.firstElementChild!;
    const [list, content] = Array.from(root.children);
    const label = screen.getByText('Parent');

    expect(root.getAttribute('class')).toBe('bh-header-menu-nav');
    expect(list.getAttribute('class')).toBe('bh-header-menu-nav__list');
    expect(label.parentElement!.getAttribute('class')).toBe(
      'bh-header-menu-nav__item',
    );
    expect(label).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-header-menu-nav__label',
    );
    expect(content.getAttribute('class')).toBe(
      'bh-header-menu-nav__content bh-header-menu-nav__content-open',
    );
    const [firstLevel, childList] = Array.from(content.children);
    expect(firstLevel.getAttribute('class')).toBe(
      'bh-header-menu-nav__content-list',
    );
    const activeLink = screen.getByText('Two columns').closest('a')!;
    expect(activeLink.getAttribute('class')).toBe(
      'bh-header-menu-nav__main-link bh-header-menu-nav__main-link-active',
    );
    expect(activeLink.querySelector('svg')).toHaveClass(
      'bh-icon',
      'bh-header-menu-nav__arrow-icon',
    );
    expect(
      screen
        .getByText('Link')
        .closest('a')!
        .querySelector('.bh-header-menu-nav__item-arrow-icon'),
    ).toHaveClass('bh-icon__size-18');
    expect(childList.getAttribute('class')).toBe(
      'bh-header-menu-nav__content-child-list bh-header-menu-nav__content-child-list-columns-2',
    );
    const link = screen.getByText('A').closest('a')!;
    expect(link.getAttribute('class')).toBe(
      'bh-header-menu-nav__link bh-header-menu-nav__link-height-fit',
    );
    expect(screen.getByText('A')).toHaveClass('bh-header-menu-nav__text-link');
    expect(screen.getByText('D')).toHaveClass(
      'bh-header-menu-nav__text-description',
    );
    expect(screen.getByText('B').closest('button')).toHaveClass(
      'bh-header-menu-nav__link',
    );
  });

  test('other column counts set the custom property of the child list', async () => {
    await open(true);
    fireEvent.mouseEnter(screen.getByText('Three columns').closest('a')!);
    const childList = screen.getByText('C').closest('a')!
      .parentElement as HTMLElement;

    expect(childList.getAttribute('class')).toBe(
      'bh-header-menu-nav__content-child-list bh-header-menu-nav__content-child-list-columns',
    );
    expect(
      childList.style.getPropertyValue('--bothub-header-menu-nav-columns'),
    ).toBe('3');
  });

  test('the content of an item when not on desktop', async () => {
    await open(false);
    const label = screen.getByText('Parent');

    expect(label).toHaveClass('bh-typography__body-l-semibold');
    expect(label.nextElementSibling!.getAttribute('class')).toBe(
      'bh-header-menu-nav__content-mobile',
    );
  });
});

describe('MultilevelMenu classes', () => {
  afterEach(() => {
    cleanup();
  });

  const config: TMenuItem[] = [
    {
      accordion_title: 'Menu',
      children: [
        {
          title: 'Parent',
          children: [
            { title: 'A', sub_title: 'a', description: 'Desc', path: '/a' },
            { title: 'B', path: '/b' },
          ],
        },
        { title: 'Link', path: '/link' },
      ],
    },
    {
      accordion_title: 'Hidden icons',
      linkIcon_hidden: true,
      children: [{ title: 'Hidden', path: '/hidden' }],
    },
  ];

  test('the accordion, its levels and their parts', () => {
    const { container } = customRender(<MultilevelMenu config={config} />);
    const nav = container.querySelector('nav')!;
    const header = screen.getByText('Menu').parentElement!;

    expect(nav.getAttribute('class')).toBe('bh-header-multi-level-menu');
    expect(nav.firstElementChild!.getAttribute('class')).toBe(
      'bh-header-multi-level-menu__wrapper',
    );
    expect(header.parentElement!.getAttribute('class')).toBe(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__li',
    );
    expect(header.getAttribute('class')).toBe(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__header',
    );
    expect(screen.getByText('Menu')).toHaveClass(
      'bh-typography__body-l-semibold',
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__title',
    );

    fireEvent.click(header);

    expect(header).toHaveClass(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__header-active',
    );
    expect(screen.getByText('Menu')).toHaveClass(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__title-open',
    );
    expect(header.querySelector('svg')).toHaveClass(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__arrow-down-icon',
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__arrow-down-icon-open',
    );
    // The first level: an item with children is a div, a link an anchor.
    const parentItem = document.querySelector('li[data-test="Parent"]')!;
    expect(parentItem.getAttribute('class')).toBe(
      'bh-header-multi-level-menu-multi-level-menu-first-level-ui__li bh-header-multi-level-menu-multi-level-menu-first-level-ui__li-got-child',
    );
    expect(parentItem.firstElementChild!.tagName).toBe('DIV');
    // The second level shows the children of the first item.
    expect(parentItem.firstElementChild).toHaveClass(
      'bh-header-multi-level-menu-multi-level-menu-first-level-ui__header-active',
    );
    const linkItem = document.querySelector('li[data-test="Link"]')!;
    expect(linkItem.firstElementChild!.tagName).toBe('A');
    expect(linkItem.querySelector('svg')!.getAttribute('class')).toContain(
      'bh-header-multi-level-menu__arrow-right-45',
    );
    const secondLevelItem = document.querySelector('li[data-test="A"]')!;
    expect(secondLevelItem.getAttribute('class')).toBe(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__second-level-li',
    );
    expect(secondLevelItem.parentElement!.getAttribute('class')).toBe(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__second-level-content-wrapper',
    );
    expect(screen.getByText('a')).toHaveClass(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__second-level-sub-title',
    );
    expect(screen.getByText('Desc')).toHaveClass(
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__second-level-description',
    );
    expect(secondLevelItem.querySelector('svg')).toHaveClass(
      'bh-header-multi-level-menu__arrow-right-45',
      'bh-header-multi-level-menu__second-level-arrow-right-45',
      'bh-header-multi-level-menu-multi-level-menu-accordion-ui__second-level-arrow',
    );
  });

  test('`linkIcon_hidden` hides the arrows of the links', () => {
    customRender(<MultilevelMenu config={config} />);
    fireEvent.click(screen.getByText('Hidden icons').parentElement!);

    expect(document.querySelector('li[data-test="Hidden"] svg')).toHaveClass(
      'bh-header-multi-level-menu__arrow-right-45-hidden',
    );
  });
});

describe('Header animations', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const advance = (time: number) =>
    act(async () => {
      vi.advanceTimersByTime(time);
    });

  test('the menu and the dropdowns are there until they have closed', async () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    const nav = customRender(
      inHeader(
        <HeaderNavDropdown label="Section">
          <span>Item</span>
        </HeaderNavDropdown>,
      ),
    );
    fireEvent.click(screen.getByText('Section'));
    const body = screen.getByText('Item').parentElement!;
    expect(body.style.cssText).toBe('opacity: 1; transform: scale(1);');
    fireEvent.click(screen.getByText('Section'));
    expect(body.style.cssText).toBe('opacity: 0; transform: scale(0.999);');
    await advance(150);
    expect(body).toBeInTheDocument();
    await advance(50);
    expect(body).not.toBeInTheDocument();
    nav.unmount();

    const user = (isInMenu: boolean) =>
      inHeader(
        <HeaderUserInfo
          avatar={<span>A</span>}
          name="User"
          tokens="1000"
        >
          <span>Item</span>
        </HeaderUserInfo>,
        { inMenu: isInMenu },
      );
    const info = customRender(user(false));
    fireEvent.click(screen.getByText('User'));
    const infoBody = screen.getByText('Item').parentElement!;
    expect(infoBody.style.transform).toBe('scale(1)');
    fireEvent.click(screen.getByText('User'));
    expect(infoBody.style.opacity).toBe('0');
    await advance(200);
    expect(infoBody).not.toBeInTheDocument();
    info.unmount();

    // Inside the menu it isn't animated.
    customRender(user(true));
    fireEvent.click(screen.getByText('User'));
    expect(screen.getByText('Item').parentElement!.style.cssText).toBe(
      'width: 0px;',
    );
    fireEvent.click(screen.getByText('User'));
    expect(screen.queryByText('Item')).toBeNull();
    cleanup();

    const header = (open: boolean) => (
      <ThemeProvider>
        <Header
          nav={<span>nav</span>}
          open={open}
        />
      </ThemeProvider>
    );
    const { container, rerender } = render(header(true));
    const menu = container.querySelector<HTMLElement>(
      '.bh-header-menu__content',
    )!;
    expect(menu.style.cssText).toBe('opacity: 1; transform: translateY(0px);');
    rerender(header(false));
    expect(menu.style.cssText).toBe(
      `opacity: 0; transform: translateY(-${window.innerHeight}px);`,
    );
    await advance(200);
    expect(menu).not.toBeInTheDocument();
  });

  test('the lists slide in with a parent, not with its other items', async () => {
    vi.useFakeTimers();
    const link = (id: string) => ({
      id,
      label: id,
      type: 'link' as const,
      href: '/',
    });
    const items: MenuItems[] = ['one', 'two'].map((id) => ({
      id,
      label: `Parent ${id}`,
      children: [
        {
          id: `${id}-list`,
          label: `List of ${id}`,
          type: 'collapse',
          children: [link(`First of ${id}`)],
        },
        link(`Link of ${id}`),
      ],
    }));
    const { container } = customRender(
      <HeaderMenuNav
        items={items}
        isDesktop
      />,
    );
    const hover = async (label: string) => {
      fireEvent.mouseEnter(screen.getByText(label).closest('a, li')!);
      await advance(100);
    };
    const sides = () =>
      Array.from(
        container.querySelectorAll('.bh-header-menu-nav__content > *'),
        (list) => list.getAttribute('data-slide'),
      );

    await hover('Parent one');
    expect(sides()).toEqual(['left', 'left']);
    const [list] = Array.from(
      container.querySelectorAll('.bh-header-menu-nav__content > *'),
    );

    // The list of the parent goes on, the one shown again is there at once.
    await hover('Link of one');
    await hover('List of one');
    expect(sides()).toEqual(['left', null]);
    expect(list).toBeInTheDocument();

    await hover('Parent two');
    expect(sides()).toEqual(['left', 'left']);
    await hover('Parent one');
    expect(sides()).toEqual(['right', 'right']);
  });

  test('the second level fades in only for an item the pointer picks', async () => {
    vi.useFakeTimers();
    const config: TMenuItem[] = [
      {
        accordion_title: 'Products',
        children: ['one', 'two'].map((id) => ({
          title: `Item ${id}`,
          children: [{ title: `Child of ${id}`, path: '/' }],
        })),
      },
    ];
    const { container } = customRender(<MultilevelMenu config={config} />);
    const toggle = () => fireEvent.click(screen.getByText('Products'));
    const secondLevel = () =>
      container.querySelector(
        '[class*="multi-level-menu-accordion-ui__second-level-wrapper"]',
      )!;

    toggle();
    expect(secondLevel().className).not.toContain('hovered');

    fireEvent.mouseEnter(
      screen.getByText('Item two').closest('li')!.firstElementChild!,
    );
    expect(screen.queryByText('Child of one')).toBeNull();
    await advance(200);
    expect(screen.getByText('Child of two')).toBeInTheDocument();
    expect(secondLevel().className).toContain('hovered');

    toggle();
    expect(screen.getByText('Child of two')).toBeInTheDocument();
    await advance(250);
    expect(screen.queryByText('Child of two')).toBeNull();
    toggle();
    expect(secondLevel().className).not.toContain('hovered');
  });
});

describe('Header parts', () => {
  afterEach(() => {
    cleanup();
  });

  test('HeaderLogoLink renders `as` with its class', () => {
    customRender(
      <HeaderLogoLink
        as="span"
        data-testid="logo"
      />,
    );

    expect(screen.getByTestId('logo').tagName).toBe('SPAN');
    expect(screen.getByTestId('logo')).toHaveClass('bh-header__logo-link');
  });
});
