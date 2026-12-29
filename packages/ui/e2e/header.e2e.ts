import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getStyles,
  handleArg,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
} from './harness';

const desktop = { width: 1280, height: 800 };
const tablet = { width: 900, height: 800 };
const phone = { width: 375, height: 800 };

/**
 * The one of the three layouts of the header that is shown: all of them are
 * in the DOM, with the same parts.
 */
const shown = (locator: Locator) => locator.locator('visible=true');

const getBurger = (page: Page) => shown(page.locator('button[aria-expanded]'));

/** The menu under the header: the element after its content. */
const getMenu = (page: Page) => page.locator('header > div:nth-child(2) > div');

const openMenu = async (page: Page) => {
  await getBurger(page).click();
  await getMenu(page).waitFor();
  await settle(page);
};

const getPageOverflow = (page: Page) =>
  getStyle(page.locator('body'), 'overflow-y');

/** The stories are shorter than a screen: adds a page to scroll. */
const addPage = (page: Page) =>
  page.evaluate(() => {
    const content = document.createElement('div');
    content.style.height = '3000px';
    document.body.append(content);
  });

/** The scroll of the page after a wheel over its middle. */
const wheelPage = async (page: Page, delta: number): Promise<number> => {
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height - 100);
  await page.mouse.wheel(0, delta);
  await settle(page);
  return page.evaluate(() => window.scrollY);
};

// On a tablet Storybook passes `onTabletOpen` as an implicit action, and the
// button calls it instead of opening the menu.
const uncontrolled = 'onTabletOpen:!undefined';

describe('Header: the desktop navigation', () => {
  const getParts = (page: Page) => ({
    header: page.locator('header'),
    products: shown(page.getByText('Продукты', { exact: true })),
    prices: shown(page.getByText('Цены', { exact: true })),
    // The panel is next to the list of the sections.
    panel: shown(page.locator('header ul + div')),
  });
  const getItem = (page: Page, text: string) =>
    shown(page.locator('header a', { hasText: text }));

  test('hover opens a panel, leaving it closes', async ({ openStory }) => {
    const page = await openStory('components-header--basic');
    const { header, products, panel } = getParts(page);
    await checkpoint('header-idle', header);
    expect(await panel.count()).toBe(0);

    await products.hover();
    await panel.waitFor();
    await checkpoint('nav-open', page.locator('body'));
    const [panelBox, headerBox] = await Promise.all([
      getBox(panel),
      getBox(header),
    ]);
    // Below the header.
    expect(panelBox.y).toBeGreaterThan(headerBox.y + headerBox.height);
    expect(await getItem(page, 'Генерация текста').isVisible()).toBe(true);
    // The first item is active, its list is open.
    const first = getItem(page, 'ИИ Инструменты');
    const second = getItem(page, 'Easy Writer');
    expect(await getStyle(first, 'outline-style')).toBe('solid');
    expect(await getStyle(second, 'outline-style')).toBe('none');
    expect(await getStyle(first, 'background-image')).toContain('gradient');

    // Over the panel it stays open.
    await getItem(page, 'Генерация кода').hover();
    await settle(page);
    expect(await panel.isVisible()).toBe(true);
    await page.mouse.move(640, 780);
    await panel.waitFor({ state: 'hidden' });
    await checkpoint('nav-closed', page.locator('body'));
  });

  test('the items of the panel switch its list and have a hover look', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--basic');
    const { products, panel } = getParts(page);
    await products.hover();
    await panel.waitFor();
    await settle(page);
    const oneColumn = await getBox(panel);

    const link = getItem(page, 'Генерация текста');
    // The circle behind the arrow.
    const circle = link.locator('div').last();
    const idle = await getStyles(link, ['background-color', 'outline-style']);
    const idleCircle = await getStyle(circle, 'background-color');
    await link.hover();
    await checkpoint('nav-link-hover', panel);
    expect(
      await getStyles(link, ['background-color', 'outline-style']),
    ).not.toEqual(idle);
    expect(await getStyle(link, 'outline-style')).toBe('solid');
    expect(await getStyle(circle, 'background-color')).not.toBe(idleCircle);

    const writer = getItem(page, 'Easy Writer');
    await writer.hover();
    await getItem(page, 'Поэма').first().waitFor();
    await checkpoint('nav-second-list', panel);
    expect(await link.count()).toBe(0);
    expect(await getStyle(writer, 'outline-style')).toBe('solid');
    // Two columns.
    expect((await getBox(panel)).width).toBeGreaterThan(oneColumn.width + 200);

    // An item without a list.
    await getItem(page, 'Дашборд').hover();
    await getItem(page, 'Поэма').first().waitFor({ state: 'detached' });
    await checkpoint('nav-no-list', panel);
  });

  test('another section shows its own items', async ({ openStory }) => {
    const page = await openStory('components-header--basic');
    const { products, prices, panel } = getParts(page);
    await products.hover();
    await panel.waitFor();
    await prices.hover();
    await getItem(page, 'ИИ Инструменты').waitFor({ state: 'detached' });
    await checkpoint('nav-prices', page.locator('body'));
  });

  test('the logo and the button have a hover look', async ({ openStory }) => {
    const page = await openStory('components-header--basic');
    const { header } = getParts(page);
    const logo = shown(page.locator('a[href="#home"]'));
    expect(await getStyle(logo, 'opacity')).toBe('1');
    await logo.hover();
    await checkpoint('logo-hover', header);
    expect(await getStyle(logo, 'opacity')).toBe('0.7');

    const button = shown(page.getByRole('button', { name: 'Авторизация' }));
    const idle = await getStyles(button, ['background-color']);
    await button.hover();
    await settle(page);
    expect(await getStyles(button, ['background-color'])).not.toEqual(idle);
    await checkpoint('header-button-hover', header);
  });

  test('dashboard: the links light up under the mouse', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--admin-dashboard', {
      width: 1600,
    });
    const header = page.locator('header');
    const link = shown(page.getByRole('link', { name: 'Закладки' }));
    const other = shown(page.getByRole('link', { name: 'Чаты' }));
    await checkpoint('dashboard-idle', header);
    expect(await getStyle(link, 'opacity')).toBe('0.5');
    await link.hover();
    await checkpoint('dashboard-link-hover', header);
    expect(await getStyle(link, 'opacity')).toBe('1');
    expect(await getStyle(other, 'opacity')).toBe('0.5');
  });
});

describe('Header: the language dropdown', () => {
  const getParts = (page: Page) => {
    const toggler = shown(page.getByRole('button', { name: 'ru' }));
    return {
      header: page.locator('header'),
      toggler,
      list: shown(page.locator('header button + div > ul')),
      items: shown(page.locator('header button + div > ul > li')),
    };
  };
  const open = async (page: Page) => {
    const { toggler, list } = getParts(page);
    await toggler.click();
    await list.waitFor();
    await settle(page);
  };

  test('a click opens the list under the button and closes it', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--basic');
    const { toggler, list, items } = getParts(page);
    const text = toggler.getByText('ru');
    const idle = await getStyle(text, 'color');
    expect(await list.count()).toBe(0);

    await open(page);
    await leave(page);
    await checkpoint('lang-open', page.locator('body'));
    expect(await items.allInnerTexts()).toEqual(['RU', 'EN', 'ES', 'DE']);
    const [togglerBox, listBox] = await Promise.all([
      getBox(toggler),
      getBox(list),
    ]);
    expect(listBox.y).toBeGreaterThanOrEqual(togglerBox.y + togglerBox.height);
    expect(listBox.x).toBeCloseTo(togglerBox.x, 0);
    // The accent color while it is open; the arrow is turned.
    expect(await getStyle(text, 'color')).not.toBe(idle);
    expect(await getStyle(toggler.locator('svg').last(), 'transform')).toBe(
      'matrix(-1, 0, 0, -1, 0, 0)',
    );

    await toggler.click();
    await list.waitFor({ state: 'detached' });
    await leave(page);
    await settle(page);
    expect(await getStyle(text, 'color')).toBe(idle);
  });

  test('hover looks of the button and of an item, a choice closes the list', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--basic');
    const { header, toggler, list, items } = getParts(page);
    const text = toggler.getByText('ru');
    const idle = await getStyle(text, 'color');
    await toggler.hover();
    await checkpoint('lang-toggler-hover', header);
    expect(await getStyle(text, 'color')).not.toBe(idle);

    await open(page);
    const item = items.nth(2);
    const idleItem = await getStyle(item, 'color');
    await item.hover();
    await checkpoint('lang-item-hover', list);
    expect(await getStyle(item, 'color')).not.toBe(idleItem);
    expect(await getStyle(items.nth(1), 'color')).toBe(idleItem);

    await item.click();
    await list.waitFor({ state: 'detached' });
  });

  test('a click outside and a scroll of the page close it', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--basic');
    const { list } = getParts(page);
    await open(page);
    await page.mouse.click(200, 600);
    await list.waitFor({ state: 'detached' });

    await addPage(page);
    await open(page);
    expect(await wheelPage(page, 200)).toBe(200);
    await list.waitFor({ state: 'detached' });
    // The header is fixed, over the scrolled page.
    expect((await getBox(page.locator('header'))).y).toBe(0);
  });
});

describe('Header: the user dropdown', () => {
  const getParts = (page: Page) => {
    const name = shown(page.getByText('Артём'));
    const head = name.locator('xpath=../../..');
    return {
      header: page.locator('header'),
      head,
      list: head.locator('xpath=following-sibling::*[1]'),
      settings: shown(page.getByText('Настройки', { exact: true })),
    };
  };

  test('opens under the head with its width, closes in every way', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--authorized');
    const { header, head, list, settings } = getParts(page);
    await leave(page);
    const idle = await getStyle(head, 'background-color');
    await checkpoint('user-idle', header);

    await head.hover();
    await checkpoint('user-hover', header);
    expect(await getStyle(head, 'background-color')).not.toBe(idle);
    await head.click();
    await settings.waitFor();
    await checkpoint('user-open', page.locator('body'));
    const [headBox, listBox] = await Promise.all([getBox(head), getBox(list)]);
    expect(listBox.y).toBeGreaterThan(headBox.y + headBox.height);
    expect(listBox.width).toBeCloseTo(headBox.width, 0);

    const idleItem = await getStyles(settings, ['color', 'background-color']);
    await settings.hover();
    await checkpoint('user-item-hover', list);
    expect(
      await getStyles(settings, ['color', 'background-color']),
    ).not.toEqual(idleItem);

    // The head again, a click outside, an item.
    await head.click();
    await settings.waitFor({ state: 'detached' });
    await head.click();
    await settings.waitFor();
    await page.mouse.click(200, 600);
    await settings.waitFor({ state: 'detached' });
    await head.click();
    await settings.click();
    await settings.waitFor({ state: 'detached' });
  });
});

describe('Header: the menu', () => {
  (
    [
      ['tablet', tablet],
      ['phone', phone],
    ] as const
  ).forEach(([name, size]) => {
    test(`${name}: covers the page under the header and locks its scroll`, async ({
      openStory,
    }) => {
      const page = await openStory('components-header--authorized', {
        ...size,
        args: uncontrolled,
      });
      await addPage(page);
      const header = page.locator('header');
      const burger = getBurger(page);
      const menu = getMenu(page);
      expect(await getPageOverflow(page)).toBe('visible');
      await wheelPage(page, 200);
      await checkpoint(`menu-${name}-closed`, header);
      expect(await burger.getAttribute('aria-expanded')).toBe('false');

      await openMenu(page);
      // Back at the top, where the menu is.
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      await leave(page);
      await checkpoint(`menu-${name}-open`, page.locator('body'));
      expect(await burger.getAttribute('aria-expanded')).toBe('true');
      const [headerBox, menuBox] = await Promise.all([
        getBox(header),
        getBox(menu),
      ]);
      expect(menuBox.x).toBe(0);
      expect(menuBox.width).toBe(size.width);
      expect(menuBox.y).toBeCloseTo(headerBox.y + headerBox.height, 0);
      expect(menuBox.y + menuBox.height).toBeCloseTo(size.height, 0);
      // Over the page, and opaque.
      expect(
        await menu.evaluate((node) => {
          const { x, y, width, height } = node.getBoundingClientRect();
          return node.contains(
            document.elementFromPoint(x + width / 2, y + height - 50),
          );
        }),
      ).toBe(true);
      expect(await getStyle(menu, 'background-color')).toMatch(/^rgb\(/);

      // The page behind doesn't scroll.
      expect(await getPageOverflow(page)).toBe('hidden');
      expect(await wheelPage(page, 500)).toBe(0);

      await burger.click();
      await menu.waitFor({ state: 'detached' });
      expect(await burger.getAttribute('aria-expanded')).toBe('false');
      expect(await getPageOverflow(page)).toBe('visible');
      expect(await wheelPage(page, 500)).toBe(500);

      // And again.
      await openMenu(page);
      expect(await getPageOverflow(page)).toBe('hidden');
      expect(await wheelPage(page, 500)).toBe(0);
    });
  });

  test('phone: the burger turns into a cross', async ({ openStory }) => {
    const page = await openStory('components-header--basic', phone);
    const burger = getBurger(page);
    const lines = burger.locator('div > div');
    const getLines = async () => {
      await settle(page);
      return lines.evaluateAll((nodes) =>
        nodes.map((node) => {
          const { opacity, transform } = getComputedStyle(node);
          return { opacity, transform };
        }),
      );
    };
    const closed = await getLines();
    expect(closed).toHaveLength(3);
    await checkpoint('burger-closed', burger);
    await openMenu(page);
    await leave(page);
    expect(await getLines()).not.toEqual(closed);
    await checkpoint('burger-open', burger);
    await burger.click();
    await getMenu(page).waitFor({ state: 'detached' });
    expect(await getLines()).toEqual(closed);
  });

  test('phone: a short screen scrolls the menu, not the page', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--authorized', {
      width: 375,
      height: 300,
    });
    await addPage(page);
    await openMenu(page);
    const menu = getMenu(page);
    const item = shown(page.getByText('Компания', { exact: true }));
    const top = (await getBox(item)).y;
    await page.mouse.move(300, 200);
    await page.mouse.wheel(0, 1000);
    await settle(page);
    expect((await getBox(item)).y).toBeLessThan(top);
    expect(
      await menu.evaluate(
        ({ scrollTop, scrollHeight, clientHeight }) =>
          scrollHeight - clientHeight - scrollTop,
      ),
    ).toBeLessThan(1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await checkpoint('menu-phone-scrolled', page.locator('body'));
  });

  test('phone: the user info is an accordion in the menu', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--authorized', phone);
    await openMenu(page);
    const head = shown(page.getByText('Артём')).locator('xpath=../../..');
    const list = head.locator('xpath=following-sibling::*[1]');
    const headBox = await getBox(head);
    expect(headBox.width).toBeCloseTo(phone.width, 0);
    await head.click();
    await list.waitFor();
    await leave(page);
    await checkpoint('menu-phone-user', page.locator('body'));
    const listBox = await getBox(list);
    expect(listBox.y).toBeGreaterThan(headBox.y + headBox.height);
    expect(listBox.width).toBeCloseTo(headBox.width, 0);
    // In the flow of the menu, not over it.
    expect(await getStyle(list, 'position')).toBe('static');
    await head.click();
    await list.waitFor({ state: 'detached' });
  });

  (
    [
      ['tablet', tablet],
      ['phone', phone],
    ] as const
  ).forEach(([name, size]) => {
    test(`${name}: the sections of the menu open over it`, async ({
      openStory,
    }) => {
      const page = await openStory('components-header--basic', {
        ...size,
        args: uncontrolled,
      });
      await openMenu(page);
      await shown(page.getByText('Продукты', { exact: true })).hover();
      const link = shown(page.locator('a', { hasText: 'Генерация текста' }));
      await link.waitFor();
      await checkpoint(`menu-${name}-section`, page.locator('body'));
      // The arrows are shown on a tablet only.
      expect(await link.locator('svg').last().isVisible()).toBe(
        name === 'tablet',
      );
      const writer = shown(page.locator('a', { hasText: 'Easy Writer' }));
      await writer.hover();
      await link.waitFor({ state: 'detached' });
      await checkpoint(`menu-${name}-second-section`, page.locator('body'));
      expect(await getStyle(writer, 'outline-style')).toBe(
        name === 'tablet' ? 'solid' : 'none',
      );
    });
  });

  test('controlled: the button only calls the parent', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--basic', tablet);
    await handleArg(page, 'onTabletOpen', { tabletMenuOpen: true });
    await getBurger(page).click();
    await page
      .locator('button[aria-expanded="true"]')
      .locator('visible=true')
      .waitFor();
    expect(await takeCalls(page)).toEqual(['onTabletOpen']);
    expect(await getMenu(page).count()).toBe(0);
    expect(await getPageOverflow(page)).toBe('visible');
    await leave(page);
    await checkpoint('burger-controlled', page.locator('header'));
  });

  test('dashboard, a preset: the menu on a tablet', async ({ openStory }) => {
    const page = await openStory('components-header--dashboard-tablet', {
      ...tablet,
      args: `${uncontrolled};isPreset:!true`,
    });
    await checkpoint('dashboard-tablet', page.locator('body'));
    // The first one: the menu has a dropdown button of its own.
    await getBurger(page).first().click();
    const menu = getMenu(page);
    await menu.waitFor();
    await leave(page);
    await checkpoint('dashboard-tablet-open', page.locator('body'));
    expect(await getStyle(menu, 'position')).toBe('fixed');
    expect((await getBox(menu)).width).toBe(tablet.width);
    expect(await getPageOverflow(page)).toBe('hidden');
    await getBurger(page).first().click();
    await menu.waitFor({ state: 'detached' });
    expect(await getPageOverflow(page)).toBe('visible');
  });
});

describe('Header: a live resize', () => {
  test('three layouts, one at a time', async ({ openStory }) => {
    const page = await openStory('components-header--basic', desktop);
    const header = page.locator('header');
    const logo = shown(page.locator('a[href="#home"]'));
    const burger = getBurger(page);
    const nav = shown(page.getByText('Продукты', { exact: true }));
    const lang = shown(page.getByRole('button', { name: 'ru' }));
    const user = shown(page.getByRole('button', { name: 'Авторизация' }));
    const getLayout = async () => {
      await settle(page);
      const counts = await Promise.all(
        [logo, lang, burger, nav, user].map((part) => part.count()),
      );
      return {
        counts,
        logo: getCenter(await getBox(logo)).x,
        height: (await getBox(header)).height,
      };
    };

    const onDesktop = await getLayout();
    expect(onDesktop.counts).toEqual([1, 1, 0, 1, 1]);
    expect(onDesktop.logo).toBeLessThan(desktop.width / 4);
    await checkpoint('resize-desktop', page.locator('body'));

    await page.setViewportSize(tablet);
    const onTablet = await getLayout();
    expect(onTablet.counts).toEqual([1, 1, 1, 0, 1]);
    expect(onTablet.logo).toBeCloseTo(tablet.width / 2, 0);
    // The burger is at the left on a tablet, at the right on a phone.
    expect((await getBox(burger)).x).toBeLessThan(onTablet.logo);
    await checkpoint('resize-tablet', page.locator('body'));

    await page.setViewportSize(phone);
    const onPhone = await getLayout();
    expect(onPhone.counts).toEqual([1, 1, 1, 0, 0]);
    expect((await getBox(burger)).x).toBeGreaterThan(phone.width / 2);
    expect(onPhone.height).toBeLessThan(onDesktop.height);
    await checkpoint('resize-phone', page.locator('body'));

    await page.setViewportSize(desktop);
    expect(await getLayout()).toEqual(onDesktop);
  });

  test('an open menu is hidden on a desktop and comes back', async ({
    openStory,
  }) => {
    const page = await openStory('components-header--basic', phone);
    await openMenu(page);
    const menu = getMenu(page);
    await page.setViewportSize(desktop);
    await settle(page);
    expect(await menu.isVisible()).toBe(false);
    await checkpoint('resize-open-desktop', page.locator('body'));
    await page.setViewportSize(tablet);
    await settle(page);
    expect(await menu.isVisible()).toBe(true);
    const box = await getBox(menu);
    expect(box.y + box.height).toBeCloseTo(tablet.height, 0);
    await checkpoint('resize-open-tablet', page.locator('body'));
  });
});

describe('Footer', () => {
  test('the links change their color with their icon', async ({
    openStory,
  }) => {
    const page = await openStory('components-footer--basic');
    const footer = page.locator('footer');
    await checkpoint('footer-idle', footer);
    const plain = page.getByRole('link', { name: 'Тарифы' });
    const idle = await getStyle(plain, 'color');
    expect(await getStyle(plain, 'cursor')).toBe('pointer');
    await plain.hover();
    await checkpoint('footer-link-hover', footer);
    const accent = await getStyle(plain, 'color');
    expect(accent).not.toBe(idle);

    const withIcon = page.getByRole('link', { name: 'email@bothub.chat' });
    const icon = withIcon.locator('path').first();
    expect(await getStyle(icon, 'fill')).toBe(idle);
    await withIcon.hover();
    await checkpoint('footer-icon-link-hover', footer);
    expect(await getStyle(icon, 'fill')).toBe(accent);
    expect(await getStyle(plain, 'color')).toBe(idle);
  });

  test('a live resize: four, two and one columns', async ({ openStory }) => {
    const page = await openStory('components-footer--basic');
    const labels = ['Информация', 'Наши продукты', 'Контакты'].map((text) =>
      // The last one: there is a link «Контакты» too.
      page.getByText(text, { exact: true }).last(),
    );
    const logo = page.locator('a[href="#home"]');
    const countColumns = async (name: string) => {
      await checkpoint(`footer-${name}`, page.locator('footer'));
      const boxes = await Promise.all([logo, ...labels].map(getBox));
      return new Set(boxes.map(({ x }) => Math.round(x))).size;
    };
    expect(await countColumns('desktop')).toBe(4);
    await page.setViewportSize({ width: 800, height: 800 });
    expect(await countColumns('tablet')).toBe(2);
    await page.setViewportSize(phone);
    expect(await countColumns('phone')).toBe(1);
  });

  test('mobile: only on a phone, hover, press and the active button', async ({
    openStory,
  }) => {
    const page = await openStory('components-footer--mobile', phone);
    const buttons = page.getByRole('button');
    const first = buttons.first();
    const bar = first.locator('..');
    expect(await buttons.count()).toBe(4);
    await checkpoint('footer-mobile', bar);
    expect(await getStyle(first, 'opacity')).toBe('1');

    await first.hover();
    await checkpoint('footer-mobile-hover', bar);
    expect(await getStyle(first, 'opacity')).toBe('0.8');
    await page.mouse.down();
    await checkpoint('footer-mobile-pressed', bar);
    expect(await getStyles(first, ['opacity', 'transform'])).toMatchObject({
      opacity: '0.7',
    });
    expect(await getStyle(first, 'transform')).not.toBe('none');
    await page.mouse.up();
    await leave(page);

    const icon = buttons.nth(1).locator('svg');
    const idle = await getStyle(icon, 'color');
    await setArgs(page, { activeButton: 'chats' });
    await checkpoint('footer-mobile-active', bar);
    expect(await getStyle(icon, 'color')).not.toBe(idle);

    await setArgs(page, { isPreset: true });
    await settle(page);
    // At the bottom of the screen.
    const box = await getBox(bar);
    expect(box.y + box.height).toBeCloseTo(phone.height, 0);
    await checkpoint('footer-mobile-preset', page.locator('body'));

    await page.setViewportSize(desktop);
    await settle(page);
    expect(await bar.isVisible()).toBe(false);
  });
});
