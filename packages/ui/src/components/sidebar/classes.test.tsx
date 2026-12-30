import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import React from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { DndContext, useDroppable } from '@dnd-kit/core';
import { Globals } from '@react-spring/web';
import { customRender, TestProvider } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import { useScrollbar } from '@/ui/components/scrollbar';
import {
  Sidebar,
  SidebarChat,
  SidebarDropdownItem,
  SidebarGroup,
  SidebarLangDropdown,
  SidebarLangDropdownItem,
  SidebarListActions,
  SidebarListChats,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarToggleButton,
  SidebarUser,
  SidebarUserInfoAvatar,
  SidebarUserSkeleton,
} from '.';

vi.mock('@dnd-kit/core', async (importOriginal) => {
  const original = await importOriginal<typeof import('@dnd-kit/core')>();
  return { ...original, useDroppable: vi.fn(original.useDroppable) };
});

const noop = () => {};

/** The classes of the sidebar modules. */
const classList = (element: Element | null | undefined) =>
  Array.from(new Set(element?.classList)).filter((name) =>
    name.startsWith('bh-sidebar'),
  );

const all = (container: Element, className: string) =>
  Array.from(container.querySelectorAll(`.${className}`));

/** The context of a sidebar without a Sidebar around. */
const inSidebar = (ui: React.ReactNode, { open = true, edit = false } = {}) => (
  <SidebarProvider
    isOpen={open}
    isEdit={edit}
    scrollbarElement={null}
    setIsEdit={noop}
    setIsOpen={noop}
  >
    <div data-sidebar-collapsed={open ? undefined : ''}>{ui}</div>
  </SidebarProvider>
);

// What the ResizeObservers observe: jsdom has none, the scrollbar needs it.
let observed: [callback: () => void, element: Element][] = [];

beforeEach(() => {
  observed = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      private callback: () => void;

      constructor(callback: () => void) {
        this.callback = callback;
      }

      observe(element: Element) {
        observed.push([this.callback, element]);
      }

      unobserve() {}

      disconnect() {}
    },
  );
  Globals.assign({ skipAnimation: true });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Globals.assign({ skipAnimation: false });
});

describe('Sidebar classes', () => {
  const renderSidebar = (
    props: Partial<React.ComponentProps<typeof Sidebar>> = {},
  ) =>
    customRender(
      <Sidebar
        isOpenOnTablet={false}
        logo={<i data-testid="logo" />}
        lang={<i data-testid="lang" />}
        menu={<i data-testid="menu" />}
        toggle={<i data-testid="toggle" />}
        buttons={<i data-testid="buttons" />}
        search={<i data-testid="search" />}
        banner={<i data-testid="banner" />}
        user={<i data-testid="user" />}
        aria-label="sidebar"
        {...props}
      >
        <i data-testid="child" />
      </Sidebar>,
    );
  const parentClasses = (testId: string) =>
    classList(screen.getByTestId(testId).parentElement);

  test('the parts of an open sidebar', () => {
    renderSidebar();
    const root = screen.getByLabelText('sidebar');
    const panel = root.firstElementChild!;

    expect(root.getAttribute('class')).toBe('bh-sidebar bh-sidebar__open');
    expect(root).not.toHaveAttribute('data-sidebar-collapsed');
    expect(panel.getAttribute('class')).toBe('bh-sidebar__panel');
    expect(Array.from(panel.children).map(classList)).toEqual([
      ['bh-sidebar__top', 'bh-sidebar__top-open'],
      ['bh-sidebar__content'],
      ['bh-sidebar__box-container'],
      ['bh-sidebar__bottom'],
    ]);
    ['logo', 'lang', 'menu'].forEach((part) =>
      expect(parentClasses(part), part).toEqual([
        'bh-sidebar__head',
        'bh-sidebar__head-open',
      ]),
    );
    expect(parentClasses('toggle')).toEqual(['bh-sidebar__toggle-box']);
    expect(parentClasses('buttons')).toEqual(['bh-sidebar__buttons']);
    expect(
      classList(screen.getByTestId('buttons').parentElement!.parentElement),
    ).toEqual(['bh-sidebar__toolbar']);
    expect(parentClasses('search')).toEqual(['bh-sidebar__search-box']);
    expect(parentClasses('banner')).toEqual(['bh-sidebar__box-container']);
    expect(parentClasses('user')).toEqual(['bh-sidebar__bottom']);
    // One divider, a Divider; its full width is the one of the Divider.
    const dividers = all(root, 'bh-sidebar__divider');
    expect(dividers.map((divider) => divider.getAttribute('class'))).toEqual([
      'bh-divider bh-sidebar__divider',
    ]);
    // The scrolling element of a secondary Scrollbar of 6px.
    const body = screen.getByTestId('child').parentElement!;
    expect(body).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__secondary',
      'bh-scrollbar__size-6',
      'bh-sidebar__body-scrollbar',
    );
    expect(body).not.toHaveClass('bh-sidebar__body-scrollbar-collapsed');
    expect(classList(body.parentElement!.parentElement)).toEqual([
      'bh-sidebar__wrapper',
    ]);
  });

  test('the parts of a collapsed sidebar', () => {
    renderSidebar({ open: false });
    const root = screen.getByLabelText('sidebar');

    expect(root.getAttribute('class')).toBe('bh-sidebar bh-sidebar__collapsed');
    expect(root).toHaveAttribute('data-sidebar-collapsed');
    expect(classList(root.firstElementChild!.firstElementChild)).toEqual([
      'bh-sidebar__top',
    ]);
    expect(parentClasses('toggle')).toEqual(['bh-sidebar__head']);
    expect(
      classList(screen.getByTestId('buttons').parentElement!.parentElement),
    ).toEqual(['bh-sidebar__toolbar', 'bh-sidebar__toolbar-collapsed']);
    expect(all(root, 'bh-sidebar__divider').map(classList)).toEqual(
      Array(2).fill(['bh-sidebar__divider', 'bh-sidebar__divider-collapsed']),
    );
    expect(parentClasses('child')).toEqual([
      'bh-sidebar__body-scrollbar',
      'bh-sidebar__body-scrollbar-collapsed',
    ]);
    ['logo', 'lang', 'search', 'banner'].forEach((part) =>
      expect(screen.queryByTestId(part), part).toBeNull(),
    );
  });

  test('a hidden sidebar, one open on a tablet, className, id and style', () => {
    renderSidebar({
      isHide: true,
      isOpenOnTablet: true,
      className: 'custom',
      id: 'sidebar',
      style: { color: 'red' } as React.HTMLAttributes<HTMLElement>,
    });
    const root = screen.getByLabelText('sidebar');

    expect(root.getAttribute('class')).toBe(
      'bh-sidebar bh-sidebar__hidden bh-sidebar__open-on-tablet custom',
    );
    expect(root).toHaveAttribute('id', 'sidebar');
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root.style.color).toBe('red');
  });

  test('the padding of the open sidebar makes room for its scrollbar', () => {
    const { container } = renderSidebar();
    const wrapper = container.querySelector('.bh-sidebar__wrapper')!;
    expect(classList(wrapper)).toEqual(['bh-sidebar__wrapper']);

    // More rows than fit.
    const body = container.querySelector('.bh-sidebar__body-scrollbar')!;
    Object.defineProperty(body, 'scrollHeight', { value: 1000 });
    act(() =>
      observed
        .filter(([, element]) => element === body)
        .forEach(([callback]) => callback()),
    );

    expect(classList(wrapper)).toEqual([
      'bh-sidebar__wrapper',
      'bh-sidebar__wrapper-scrollable',
    ]);
  });

  test("the shadows of the body don't change with a render", () => {
    const received = new Set<unknown>();
    const Probe = () => {
      received.add(useScrollbar().scrollShadows);
      return null;
    };
    const element = (className: string) => (
      <TestProvider>
        <Sidebar
          isOpenOnTablet={false}
          className={className}
        >
          <Probe />
        </Sidebar>
      </TestProvider>
    );
    const { rerender } = render(element('first'));
    rerender(element('second'));

    expect(received.size).toBe(1);
    const [scrollShadows] = Array.from(received) as {
      size: number;
      color?: string;
    }[];
    // The color comes from the CSS of the shadows.
    expect(scrollShadows).toMatchObject({ size: 90 });
    expect(scrollShadows.color).toBeUndefined();
  });

  test('its CSS comes after the CSS of Divider and Scrollbar', () => {
    renderSidebar({ open: false });
    const body = screen.getByTestId('child').parentElement!;
    const divider = document.querySelector('.bh-sidebar__divider')!;

    // `width: inherit; height: inherit` and `width: 100%` without it.
    expect(getComputedStyle(body).height).toBe('100%');
    expect(getComputedStyle(divider).width).toBe(
      `calc(100% - ${scaleValue('width', '32px')})`,
    );
    expect(getComputedStyle(divider).marginTop).toBe(
      scaleValue('margin-top', '16px'),
    );
  });
});

describe('SidebarChat classes', () => {
  test('a row, a selected row, className, style and DOM props', () => {
    const onClick = vi.fn();
    customRender(
      <>
        <SidebarChat
          id="plain"
          name="Plain"
          data-testid="plain"
        />
        <SidebarChat
          id="active"
          name="Active"
          active
          className="custom"
          style={{ opacity: 0.5 }}
          onClick={onClick}
          data-testid="active"
        />
      </>,
    );
    const plain = screen.getByTestId('plain');
    const active = screen.getByTestId('active');

    expect(plain.getAttribute('class')).toBe('bh-sidebar-chat');
    expect(plain).not.toHaveAttribute('aria-current');
    expect(classList(plain.firstElementChild)).toEqual([
      'bh-sidebar-chat__row',
    ]);
    // Without an icon the icon of a chat.
    expect(plain.querySelector('svg')).not.toBeNull();
    expect(screen.getByText('Plain').tagName).toBe('P');
    expect(screen.getByText('Plain')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-sidebar-chat__name',
    );
    expect(active.getAttribute('class')).toBe(
      'bh-sidebar-chat bh-sidebar-chat__active custom',
    );
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(active.style.opacity).toBe('0.5');
    fireEvent.click(active);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('the parts of the edit mode', () => {
    customRender(
      inSidebar(
        <SidebarChat
          id="chat"
          name="Plans"
          dragAriaLabel="drag"
          icon={<i data-testid="icon" />}
          checkbox={<i data-testid="checkbox" />}
        />,
        { edit: true },
      ),
    );
    const handle = screen.getByLabelText('drag');

    expect(handle.getAttribute('class')).toBe('bh-sidebar-chat__drag-handle');
    expect(classList(handle.firstElementChild)).toEqual([
      'bh-sidebar-chat__drag-icon',
    ]);
    expect(classList(screen.getByTestId('icon').parentElement)).toEqual([
      'bh-sidebar-chat__collapsed-only',
    ]);
    expect(classList(screen.getByTestId('checkbox').parentElement)).toEqual([
      'bh-sidebar-chat__open-only',
    ]);
  });

  test('the progress of a prompt queue', () => {
    customRender(
      <SidebarChat
        id="chat"
        name="Plans"
        promtQueue
        progress={{ value: 1, max: 4 }}
        progressAriaLabel="progress"
      />,
    );
    const progress = screen.getByLabelText('progress');

    expect(progress.getAttribute('class')).toBe('bh-sidebar-chat__progress');
    expect(progress.style.getPropertyValue('--sidebar-chat-progress')).toBe(
      '25%',
    );
    expect(classList(screen.getByText('25%').parentElement)).toEqual([
      'bh-sidebar-chat__open-only',
    ]);
  });

  test('the skeleton of a row in the open and the collapsed sidebar', () => {
    const skeleton = (
      <SidebarChat
        id=""
        name=""
        skeleton
      />
    );
    const { container } = customRender(
      <>
        {inSidebar(skeleton)}
        {inSidebar(skeleton, { open: false })}
      </>,
    );
    const [openSidebar, collapsedSidebar] = Array.from(container.children);
    const row = openSidebar.firstElementChild!;
    const button = collapsedSidebar.firstElementChild!;

    expect(row.getAttribute('class')).toBe('bh-sidebar-chat');
    expect(classList(row.querySelector('p'))).toEqual([
      'bh-sidebar-chat__name',
      'bh-sidebar-chat__name-skeleton',
    ]);
    expect(all(row, 'bh-skeleton').map(classList)).toEqual([
      ['bh-sidebar-chat__skeleton-icon'],
      ['bh-sidebar-chat__skeleton-name'],
    ]);
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('class')).toBe(
      'bh-sidebar-chat__skeleton-button',
    );
    expect(button).not.toHaveAttribute('type');
    // The size over the one of a Skeleton, whose CSS comes first.
    const icon = button.querySelector('.bh-skeleton')!;
    expect(getComputedStyle(icon).width).toBe(scaleValue('width', '20px'));
    expect(getComputedStyle(icon).display).toBe('flex');
  });
});

describe('SidebarGroup classes', () => {
  test('a group, its head, name, arrow and list', () => {
    const { container } = customRender(
      inSidebar(
        <>
          <SidebarGroup
            id="open"
            name="Open"
            open
            active
          >
            <i data-testid="child" />
          </SidebarGroup>
          <SidebarGroup
            id="closed"
            name="Closed"
            open={false}
          />
        </>,
      ),
    );
    const open = container.querySelector('#open')!;
    const closed = container.querySelector('#closed')!;

    expect(open.getAttribute('class')).toBe('bh-sidebar-group');
    expect(classList(open.firstElementChild)).toEqual([
      'bh-sidebar-group__head',
      'bh-sidebar-group__head-active',
    ]);
    expect(screen.getByText('Open').tagName).toBe('P');
    expect(screen.getByText('Open')).toHaveClass(
      'bh-typography__body-l-medium',
      'bh-sidebar-group__name',
    );
    expect(all(open, 'bh-sidebar-group__arrow').map(classList)).toEqual([
      ['bh-sidebar-group__arrow', 'bh-sidebar-group__arrow-open'],
    ]);
    expect(classList(screen.getByTestId('child').parentElement)).toEqual([
      'bh-sidebar-group__list',
    ]);
    expect(classList(closed.firstElementChild)).toEqual([
      'bh-sidebar-group__head',
    ]);
    expect(all(closed, 'bh-sidebar-group__arrow').map(classList)).toEqual([
      ['bh-sidebar-group__arrow'],
    ]);
  });

  test('a click opens and closes it, in the collapsed sidebar a button', () => {
    const { container } = customRender(
      inSidebar(
        <SidebarGroup
          id="group"
          name="Group"
        >
          <i data-testid="child" />
        </SidebarGroup>,
      ),
    );
    expect(screen.queryByTestId('child')).toBeNull();
    fireEvent.click(screen.getByText('Group'));
    expect(screen.queryByTestId('child')).not.toBeNull();
    expect(all(container, 'bh-sidebar-group__arrow-open')).toHaveLength(1);
    cleanup();

    const setIsOpen = vi.fn();
    const onHandleOpen = vi.fn();
    customRender(
      <SidebarProvider
        isOpen={false}
        isEdit={false}
        scrollbarElement={null}
        setIsEdit={noop}
        setIsOpen={setIsOpen}
      >
        <SidebarGroup
          id="group"
          name="Group"
          open={false}
          onHandleOpen={onHandleOpen}
        />
      </SidebarProvider>,
    );
    const button = screen.getByRole('button');
    expect(button.getAttribute('class')).toBe('bh-sidebar-group__button');
    expect(button).not.toHaveAttribute('type');
    fireEvent.click(button);
    expect(setIsOpen).toHaveBeenCalledWith(true);
    expect(onHandleOpen).toHaveBeenCalledWith(true);
  });

  test('a chat dragged over a group and over the list', () => {
    const droppable = vi.mocked(useDroppable);
    const original = droppable.getMockImplementation()!;
    droppable.mockImplementation((options) => ({
      ...original(options),
      isOver: true,
    }));
    try {
      const { container } = customRender(
        <DndContext>
          {inSidebar(
            <>
              <SidebarGroup
                id="group"
                name="Group"
              />
              <SidebarListChats />
            </>,
          )}
        </DndContext>,
      );

      expect(container.querySelector('#group')!.getAttribute('class')).toBe(
        'bh-sidebar-group bh-sidebar-group__over',
      );
      expect(all(container, 'bh-sidebar-list').map(classList)).toEqual([
        ['bh-sidebar-list', 'bh-sidebar-list__over'],
      ]);
    } finally {
      droppable.mockImplementation(original);
    }
  });

  test('the skeleton of a group', () => {
    const skeleton = (
      <SidebarGroup skeleton>
        <i data-testid="child" />
      </SidebarGroup>
    );
    const { container } = customRender(
      <>
        {inSidebar(skeleton)}
        {inSidebar(skeleton, { open: false })}
      </>,
    );
    const [open, collapsed] = all(container, 'bh-sidebar-group');

    expect(open.firstElementChild).toHaveClass(
      'bh-typography__body-l-medium',
      'bh-sidebar-group__skeleton',
    );
    expect(all(open, 'bh-skeleton').map(classList)).toEqual([
      ['bh-sidebar-group__skeleton-icon'],
      ['bh-sidebar-group__skeleton-name'],
    ]);
    expect(classList(screen.getByTestId('child').parentElement)).toEqual([
      'bh-sidebar-group__list',
      'bh-sidebar-group__list-skeleton',
    ]);
    expect(classList(collapsed.firstElementChild)).toEqual([
      'bh-sidebar-group__button',
    ]);
    // The height over the one of a Skeleton, whose CSS comes first.
    expect(getComputedStyle(open.querySelector('.bh-skeleton')!).height).toBe(
      scaleValue('height', '23px'),
    );
  });
});

describe('SidebarMenu classes', () => {
  test.each([
    [true, 'bh-sidebar-menu__list-open', ['bh-sidebar-menu__item-text']],
    [
      false,
      'bh-sidebar-menu__list-collapsed',
      ['bh-sidebar-menu__item-text', 'bh-sidebar-menu__item-text-collapsed'],
    ],
  ])('the menu and its items, open: %s', (open, listClass, textClasses) => {
    const { container } = customRender(
      inSidebar(
        <SidebarMenu>
          <SidebarMenuItem icon={<i />}>Chats</SidebarMenuItem>
          <SidebarMenuItem
            icon={<i />}
            active
            as="a"
            href="#presets"
            className="custom"
          >
            Presets
          </SidebarMenuItem>
        </SidebarMenu>,
        { open },
      ),
    );
    expect(container.querySelector('ul')).toBeNull();
    fireEvent.click(screen.getByRole('button'));
    const list = container.querySelector('ul')!;
    const [item, active] = Array.from(list.children);

    expect(classList(list.parentElement)).toEqual(['bh-sidebar-menu']);
    expect(classList(list)).toEqual(['bh-sidebar-menu__list', listClass]);
    expect(item.tagName).toBe('LI');
    expect(item.getAttribute('class')).toBe('bh-sidebar-menu__item');
    expect(item).toHaveAttribute('data-test', 'sidebar-menu-item');
    expect(classList(item.children[0])).toEqual(['bh-sidebar-menu__item-icon']);
    expect(classList(item.children[1])).toEqual(textClasses);
    expect(active.tagName).toBe('A');
    expect(active).toHaveAttribute('href', '#presets');
    expect(active).not.toHaveAttribute('as');
    expect(active.getAttribute('class')).toBe('bh-sidebar-menu__item custom');
    expect(classList(active.children[0])).toEqual([
      'bh-sidebar-menu__item-icon',
      'bh-sidebar-menu__item-icon-active',
    ]);
    expect(active.children[1]).toHaveClass(
      'bh-sidebar-menu__item-text',
      'bh-sidebar-menu__item-text-active',
    );
  });

  test('the tooltips of a collapsed menu appear while it is hovered', () => {
    const { container } = customRender(
      inSidebar(
        <SidebarMenu>
          <SidebarMenuItem icon={<i />}>Chats</SidebarMenuItem>
        </SidebarMenu>,
        { open: false },
      ),
    );
    fireEvent.click(screen.getByRole('button'));
    const list = container.querySelector('ul')!;
    const tooltip = container.querySelector('.bh-sidebar-menu__tooltip')!;

    expect(classList(tooltip)).toEqual([
      'bh-sidebar-menu__tooltip',
      'bh-sidebar-menu__tooltip-hidden',
    ]);
    fireEvent.mouseEnter(list);
    expect(classList(tooltip)).toEqual([
      'bh-sidebar-menu__tooltip',
      'bh-sidebar-menu__tooltip-visible',
    ]);
    fireEvent.mouseEnter(list.firstElementChild!);
    expect(classList(tooltip)).toEqual([
      'bh-sidebar-menu__tooltip',
      'bh-sidebar-menu__tooltip-visible',
      'bh-sidebar-menu__tooltip-hovered',
    ]);
    fireEvent.mouseLeave(list.firstElementChild!);
    fireEvent.mouseLeave(list);
    expect(classList(tooltip)).toEqual([
      'bh-sidebar-menu__tooltip',
      'bh-sidebar-menu__tooltip-hidden',
    ]);
    // The arrow has the color of the text's background, a CSS variable.
    expect(classList(tooltip.firstElementChild)).toEqual([
      'bh-sidebar-menu__tooltip-arrow',
    ]);
    expect(tooltip.querySelector('path')).toHaveAttribute(
      'fill',
      'var(--bothub-tokens-divider)',
    );
    expect(tooltip.lastElementChild).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-sidebar-menu__tooltip-text',
    );
  });
});

describe('SidebarLangDropdown classes', () => {
  test('the dropdown opens, a click on an item closes it', () => {
    const onClick = vi.fn();
    const ref = React.createRef<HTMLLIElement>();
    customRender(
      <SidebarLangDropdown
        lang="ru"
        className="custom"
        data-testid="lang"
      >
        <ul data-testid="list">
          <SidebarLangDropdownItem
            ref={ref}
            className="item"
            onClick={onClick}
          >
            en
          </SidebarLangDropdownItem>
        </ul>
      </SidebarLangDropdown>,
    );
    const root = screen.getByTestId('lang');
    const toggler = screen.getByRole('button');

    expect(root.getAttribute('class')).toBe('bh-sidebar-lang custom');
    expect(toggler.getAttribute('class')).toBe('bh-sidebar-lang__toggler');
    expect(toggler).not.toHaveAttribute('type');
    expect(Array.from(toggler.children).map(classList)).toEqual([
      ['bh-sidebar-lang__toggler-icon'],
      ['bh-sidebar-lang__toggler-text'],
      ['bh-sidebar-lang__toggler-arrow'],
    ]);
    // The icons take their color from the CSS variable of the theme.
    expect((toggler.firstElementChild as HTMLElement).style.color).toBe(
      'var(--bothub-colors-base-white)',
    );
    expect(screen.queryByText('en')).toBeNull();

    fireEvent.click(toggler);
    expect(classList(toggler)).toEqual([
      'bh-sidebar-lang__toggler',
      'bh-sidebar-lang__toggler-open',
    ]);
    const list = screen.getByTestId('list');
    expect(classList(list.parentElement)).toEqual(['bh-sidebar-lang__content']);
    const item = screen.getByText('en');
    expect(ref.current).toBe(item);
    expect(item.getAttribute('class')).toBe('bh-sidebar-lang-item item');

    fireEvent.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(classList(toggler)).toEqual(['bh-sidebar-lang__toggler']);
  });

  test('its text comes after the CSS of Typography', () => {
    customRender(<SidebarLangDropdown lang="ru" />);

    expect(getComputedStyle(screen.getByText('ru')).fontWeight).toBe('700');
    expect(getComputedStyle(screen.getByText('ru')).fontSize).toBe(
      scaleValue('font-size', '16px'),
    );
  });

  test('`as` picks the elements', () => {
    const { container } = customRender(
      <SidebarLangDropdown
        lang="ru"
        as="section"
      >
        <SidebarLangDropdownItem as="span">en</SidebarLangDropdownItem>
      </SidebarLangDropdown>,
    );
    fireEvent.click(screen.getByRole('button'));

    expect(container.firstElementChild!.tagName).toBe('SECTION');
    expect(container.firstElementChild).toHaveClass('bh-sidebar-lang');
    expect(screen.getByText('en').tagName).toBe('SPAN');
    expect(screen.getByText('en')).toHaveClass('bh-sidebar-lang-item');
  });
});

describe('SidebarListActions classes', () => {
  test('the menu, its content, list and items', () => {
    const onClick = vi.fn();
    const { container } = customRender(
      <SidebarListActions
        className="custom"
        data-testid="actions"
      >
        <SidebarDropdownItem
          icon={<i data-testid="icon" />}
          className="item"
          onClick={onClick}
        >
          Rename
        </SidebarDropdownItem>
      </SidebarListActions>,
    );
    const root = screen.getByTestId('actions');
    const toggler = screen.getByRole('button');

    expect(root.getAttribute('class')).toBe('bh-sidebar-dropdown custom');
    expect(toggler.getAttribute('class')).toBe('bh-sidebar-dropdown__toggler');
    expect(classList(toggler.firstElementChild)).toEqual([
      'bh-sidebar-dropdown__toggler-icon',
    ]);
    expect((toggler.firstElementChild as HTMLElement).style.color).toBe(
      'var(--bothub-colors-base-white)',
    );

    fireEvent.click(toggler);
    const item = screen.getByText('Rename').closest('button')!;
    expect(item.getAttribute('class')).toBe('bh-sidebar-dropdown__item item');
    expect(screen.getByText('Rename')).toHaveClass(
      'bh-typography__body-m-regular',
    );
    expect(item.firstElementChild).toBe(screen.getByTestId('icon'));
    expect(classList(item.parentElement)).toEqual([
      'bh-sidebar-dropdown__list',
    ]);
    const content = item.parentElement!.parentElement!;
    expect(classList(content)).toEqual(['bh-sidebar-dropdown__content']);
    // Where the toggler is.
    expect(content.style.top).toBe('0px');
    expect(content.style.left).toBe('0px');
    fireEvent.click(item);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(container.contains(content)).toBe(true);
  });

  test('a click on an item without `onClick` stays in it', () => {
    const onClick = vi.fn();
    customRender(
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions
      <div onClick={onClick}>
        <SidebarDropdownItem>Rename</SidebarDropdownItem>
      </div>,
    );

    // Not dispatched further and its default action prevented.
    expect(fireEvent.click(screen.getByText('Rename'))).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('`as` picks the element of the menu', () => {
    const { container } = customRender(<SidebarListActions as="section" />);
    const actions = container.firstElementChild!;

    expect(actions.tagName).toBe('SECTION');
    expect(classList(actions)).toEqual(['bh-sidebar-dropdown']);
  });
});

describe('SidebarUser classes', () => {
  const user = (props: React.ComponentProps<typeof SidebarUser> = {}) => (
    <SidebarUser
      avatar={<i data-testid="avatar" />}
      name="Name"
      caps="12 CAPS"
      logout={<i data-testid="logout" />}
      updateTariff={<i data-testid="tariff" />}
      {...props}
    />
  );

  test('the user of the open sidebar, a link with `linkAs`', () => {
    const onClick = vi.fn();
    const Router: React.FC<React.ComponentProps<'a'> & { to?: string }> = ({
      to,
      children,
      ...props
    }) => (
      <a
        {...props}
        href={to}
      >
        {children}
      </a>
    );
    const { container } = customRender(
      inSidebar(user({ linkAs: Router, to: '#user', onClick })),
    );
    const link = screen.getByRole('link');

    expect(link).toHaveAttribute('href', '#user');
    expect(link.getAttribute('class')).toBe('bh-sidebar-user-info__info');
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(classList(link.parentElement)).toEqual([
      'bh-sidebar-user-info__box',
    ]);
    expect(screen.getByTestId('logout').parentElement).toBe(link.parentElement);
    const root = container.querySelector('.bh-sidebar-user-info')!;
    expect(screen.getByTestId('tariff').parentElement).toBe(root);
    expect(classList(screen.getByTestId('avatar').parentElement)).toEqual([
      'bh-sidebar-user-info__avatar-box',
    ]);
    expect(classList(link.lastElementChild)).toEqual([
      'bh-sidebar-user-info__text-box',
    ]);
    expect(screen.getByText('Name')).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-sidebar-user-info__name',
    );
    expect(screen.getByText('12 CAPS')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-sidebar-user-info__caps',
    );
  });

  test('only the avatar in the collapsed sidebar, unless `alwaysOpen`', () => {
    const { container } = customRender(inSidebar(user(), { open: false }));
    const box = screen.getByTestId('avatar').parentElement!;

    expect(box.tagName).toBe('DIV');
    expect(box.getAttribute('class')).toBe('bh-sidebar-user-info__box-avatar');
    expect(screen.queryByText('Name')).toBeNull();
    expect(container.querySelector('.bh-sidebar-user-info')).toBeNull();
    cleanup();

    customRender(inSidebar(user({ alwaysOpen: true }), { open: false }));
    expect(screen.getByText('Name')).not.toBeNull();
  });

  test('the skeleton', () => {
    const { container } = customRender(inSidebar(<SidebarUserSkeleton />));

    expect(all(container, 'bh-sidebar-user-info')).toHaveLength(1);
    expect(
      all(container, 'bh-sidebar-user-info__avatar-skeleton')[0],
    ).toHaveClass('bh-skeleton__circular');
    cleanup();

    const collapsed = customRender(
      inSidebar(<SidebarUserSkeleton />, { open: false }),
    ).container.firstElementChild!;
    expect(classList(collapsed.firstElementChild)).toEqual([
      'bh-sidebar-user-info__avatar-skeleton',
    ]);
  });

  test('the ring of the avatar by the tariff, always 40px', () => {
    const { container } = customRender(
      <>
        <SidebarUserInfoAvatar
          size={64}
          className="custom"
          style={{ opacity: 0.5 }}
        />
        {(['FREE', 'BASIC', 'PREMIUM', 'DELUXE', 'ELITE'] as const).map(
          (tariffPlan) => (
            <SidebarUserInfoAvatar
              key={tariffPlan}
              tariffPlan={tariffPlan}
            />
          ),
        )}
      </>,
    );
    const avatars = all(container, 'bh-avatar');

    expect(avatars.map(classList)).toEqual([
      ['bh-sidebar-user-info-avatar'],
      ['bh-sidebar-user-info-avatar', 'bh-sidebar-user-info-avatar__free'],
      ['bh-sidebar-user-info-avatar', 'bh-sidebar-user-info-avatar__basic'],
      ['bh-sidebar-user-info-avatar', 'bh-sidebar-user-info-avatar__premium'],
      ['bh-sidebar-user-info-avatar', 'bh-sidebar-user-info-avatar__premium'],
      ['bh-sidebar-user-info-avatar', 'bh-sidebar-user-info-avatar__premium'],
    ]);
    avatars.forEach((avatar) =>
      expect(avatar).toHaveClass('bh-avatar', 'bh-avatar__size-40'),
    );
    expect(avatars[0]).toHaveClass('custom');
    expect((avatars[0] as HTMLElement).style.opacity).toBe('0.5');
    expect(container.querySelector('[tariffplan]')).toBeNull();
  });
});

describe('SidebarToggleButton classes', () => {
  test('the toggle button opens and collapses the sidebar', () => {
    const setIsOpen = vi.fn();
    customRender(
      <SidebarProvider
        isOpen
        isEdit={false}
        scrollbarElement={null}
        setIsEdit={noop}
        setIsOpen={setIsOpen}
      >
        <SidebarToggleButton
          className="custom"
          variant="primary"
          expandAriaLabel="expand"
          collapseAriaLabel="collapse"
        />
      </SidebarProvider>,
    );
    const button = screen.getByLabelText('collapse');

    // Always a `text` button without hover colors.
    expect(button).toHaveClass(
      'bh-button__text',
      'bh-sidebar-toggle-button',
      'custom',
    );
    expect(button).not.toHaveClass('bh-button__text-hover');
    expect(button).not.toHaveClass('bh-button__primary');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button.querySelector('svg')!.style.color).toBe(
      'var(--bothub-colors-gray-scale-gray1)',
    );
    fireEvent.click(button);
    expect(setIsOpen).toHaveBeenCalledWith(false);
  });
});
