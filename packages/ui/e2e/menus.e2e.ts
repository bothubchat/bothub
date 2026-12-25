import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getStyles,
  handleArg,
  isInViewport,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
} from './harness';

const transparent = 'rgba(0, 0, 0, 0)';

/** Moves the story from the edges of the page. */
const moveStory = (page: Page, margin: string) =>
  page.evaluate((value) => {
    document.querySelector<HTMLElement>('#storybook-root')!.style.margin =
      value;
  }, margin);

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

describe('Menu', () => {
  const getParts = (page: Page) => ({
    trigger: page.locator('button[aria-haspopup="menu"]'),
    menu: page.getByRole('menu'),
  });
  const open = async (page: Page) => {
    const { trigger, menu } = getParts(page);
    await trigger.click();
    await menu.waitFor();
    await leave(page);
    await settle(page);
  };

  test('a click opens it under the button, items have a hover look', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menu--basic');
    const { trigger, menu } = getParts(page);
    expect(await menu.count()).toBe(0);
    expect(await trigger.getAttribute('aria-expanded')).toBe('false');
    await open(page);
    await checkpoint('menu-open', page.locator('body'));
    expect(await trigger.getAttribute('aria-expanded')).toBe('true');
    expect(await getStyles(menu, ['opacity', 'transform'])).toEqual({
      opacity: '1',
      transform: 'matrix(1, 0, 0, 1, 0, 0)',
    });
    const [triggerBox, menuBox] = await Promise.all([
      getBox(trigger),
      getBox(menu),
    ]);
    expect(menuBox.x).toBeCloseTo(triggerBox.x, 0);
    // `offset` isn't scaled.
    expect(menuBox.y).toBeCloseTo(triggerBox.y + triggerBox.height + 8, 0);

    const item = menu.getByRole('button', { name: 'Пресеты' });
    expect(await getBackground(item)).toBe(transparent);
    await item.hover();
    await checkpoint('menu-item-hover', menu);
    expect(await getBackground(item)).not.toBe(transparent);
    // It stays open after a click on an item.
    await item.click();
    await settle(page);
    expect(await menu.isVisible()).toBe(true);
  });

  const waysToClose: [way: string, close: (page: Page) => Promise<void>][] = [
    ['the button', (page) => getParts(page).trigger.click()],
    ['a click outside', (page) => page.mouse.click(800, 600)],
    ['Escape', (page) => page.keyboard.press('Escape')],
  ];
  waysToClose.forEach(([way, close]) => {
    test(`${way} closes it`, async ({ openStory }) => {
      const page = await openStory('ui-components-menu--basic');
      const { trigger, menu } = getParts(page);
      await open(page);
      await close(page);
      await menu.waitFor({ state: 'detached' });
      expect(await trigger.getAttribute('aria-expanded')).toBe('false');
      await open(page);
      expect(await menu.isVisible()).toBe(true);
    });
  });

  test('keyboard: Enter opens it, Tab goes to its items', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menu--custom-trigger');
    const { menu } = getParts(page);
    await page.keyboard.press('Tab');
    await checkpoint('menu-custom-focus', page.locator('body'));
    await page.keyboard.press('Enter');
    await menu.waitFor();
    await checkpoint('menu-custom-open', page.locator('body'));
    expect(await menu.getByRole('button').count()).toBe(3);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'detached' });
  });

  (['left', 'right', 'center'] as const).forEach((position) => {
    test(`position ${position}: aligned with the button`, async ({
      openStory,
    }) => {
      const page = await openStory(`ui-components-menu--position-${position}`);
      const { trigger, menu } = getParts(page);
      // At the right edge of the page.
      await open(page);
      await checkpoint(`menu-${position}-edge`, page.locator('body'));
      expect(await isInViewport(menu)).toBe(true);
      await trigger.click();
      await menu.waitFor({ state: 'detached' });

      await moveStory(page, '300px 600px 0px 300px');
      await open(page);
      await checkpoint(`menu-${position}`, page.locator('body'));
      const [triggerBox, menuBox] = await Promise.all([
        getBox(trigger),
        getBox(menu),
      ]);
      const getEdge = ({ x, width }: typeof menuBox) =>
        ({ left: x, right: x + width, center: x + width / 2 })[position];
      expect(getEdge(menuBox)).toBeCloseTo(getEdge(triggerBox), 0);
      expect(menuBox.width).toBeGreaterThan(triggerBox.width);
    });
  });

  test('near the bottom of the screen it opens above the button', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menu--basic');
    await moveStory(page, '700px 0px 0px 100px');
    const { trigger, menu } = getParts(page);
    await open(page);
    await checkpoint('menu-above', page.locator('body'));
    const [triggerBox, menuBox] = await Promise.all([
      getBox(trigger),
      getBox(menu),
    ]);
    expect(menuBox.y + menuBox.height).toBeCloseTo(triggerBox.y - 8, 0);
  });

  test('a long content scrolls in the menu', async ({ openStory }) => {
    const page = await openStory('ui-components-menu--long-content');
    const { menu } = getParts(page);
    await open(page);
    await checkpoint('menu-long', page.locator('body'));
    const first = menu.getByRole('button', { name: 'Пункт 1', exact: true });
    const last = menu.getByRole('button', { name: 'Пункт 20' });
    const menuBox = await getBox(menu);
    expect(menuBox.height).toBeLessThanOrEqual(402);
    expect((await getBox(last)).y).toBeGreaterThan(menuBox.y + menuBox.height);

    const { y } = await getBox(first);
    await first.hover();
    await page.mouse.wheel(0, 150);
    await settle(page);
    expect((await getBox(first)).y).toBeCloseTo(y - 150, 0);
    // The scroll of the menu itself doesn't close it.
    expect(await getBox(menu)).toEqual(menuBox);
    await page.mouse.wheel(0, 5000);
    await settle(page);
    const lastBox = await getBox(last);
    expect(lastBox.y + lastBox.height).toBeLessThan(menuBox.y + menuBox.height);
    await last.hover();
    await checkpoint('menu-long-end', menu);
  });

  test('close on click: an item closes it', async ({ openStory }) => {
    const page = await openStory('ui-components-menu--close-on-click');
    const { menu } = getParts(page);
    await open(page);
    await checkpoint('menu-close-on-click', page.locator('body'));
    await menu.getByRole('button', { name: 'Пункт 1' }).click();
    await menu.waitFor({ state: 'detached' });
  });

  test('controlled: the button and Escape only call the parent', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menu--basic');
    const { trigger, menu } = getParts(page);
    await setArgs(page, { open: true });
    await handleArg(page, 'onOpenChange');
    await menu.waitFor();
    await trigger.click();
    await page.keyboard.press('Escape');
    await settle(page);
    expect(await menu.isVisible()).toBe(true);
    expect(await takeCalls(page)).toEqual([
      'onOpenChange(false)',
      'onOpenChange(false)',
    ]);
    await setArgs(page, { open: false });
    await menu.waitFor({ state: 'detached' });
  });

  test('`disablePortal`: at the same place, next to the button', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menu--position-right');
    await moveStory(page, '300px 600px 0px 300px');
    const { trigger, menu } = getParts(page);
    await open(page);
    const inPortal = await getBox(menu);
    await trigger.click();
    await menu.waitFor({ state: 'detached' });
    await setArgs(page, { disablePortal: true });
    await open(page);
    await checkpoint('menu-no-portal', page.locator('body'));
    expect(await getStyle(menu, 'position')).toBe('absolute');
    expect(await page.locator('#storybook-root [role="menu"]').count()).toBe(1);
    const box = await getBox(menu);
    expect(box.x).toBeCloseTo(inPortal.x, 0);
    expect(box.y).toBeCloseTo(inPortal.y, 0);
  });

  test('inside a modal: a click in the window closes only the menu', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menu--inside-modal');
    const dialog = page.getByRole('dialog', { name: 'Модальное окно' });
    const { trigger, menu } = getParts(page);
    await open(page);
    const [triggerBox, menuBox] = await Promise.all([
      getBox(trigger),
      getBox(menu),
    ]);
    expect(menuBox.x + menuBox.width).toBeCloseTo(
      triggerBox.x + triggerBox.width,
      0,
    );
    await menu.getByRole('button', { name: 'Пункт 3' }).hover();
    await checkpoint('menu-in-modal', page.locator('body'));
    await dialog.getByText('Модальное окно').click();
    await menu.waitFor({ state: 'detached' });
    await settle(page);
    expect(await dialog.isVisible()).toBe(true);
  });

  test('light theme', async ({ openStory }) => {
    const page = await openStory('ui-components-menu--long-content', {
      theme: 'light',
    });
    const { menu } = getParts(page);
    await open(page);
    await menu.getByRole('button', { name: 'Пункт 2', exact: true }).hover();
    await checkpoint('menu-light', page.locator('body'));
    expect(await getBackground(menu)).not.toBe(transparent);
  });
});

describe('MenuDropdown', () => {
  const getParts = (page: Page) => {
    const button = page.locator('#storybook-root button').first();
    const panel = button.locator('xpath=following-sibling::*');
    return {
      button,
      panel,
      item: panel.getByText('Модели', { exact: true }).locator('..'),
    };
  };

  test('a click opens it under the button with another icon', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menudropdown--basic');
    const { button, panel, item } = getParts(page);
    const icon = await button.innerHTML();
    await leave(page);
    await checkpoint('dropdown-idle', button);
    await button.click();
    await panel.waitFor();
    await leave(page);
    await checkpoint('dropdown-open', page.locator('body'));
    expect(await button.innerHTML()).not.toBe(icon);
    expect(await button.getAttribute('aria-expanded')).toBe('true');
    expect(await getStyles(panel, ['opacity', 'position'])).toEqual({
      opacity: '1',
      position: 'absolute',
    });
    const [buttonBox, panelBox] = await Promise.all([
      getBox(button),
      getBox(panel),
    ]);
    expect(panelBox.y).toBeGreaterThan(buttonBox.y + buttonBox.height);
    // As wide as its items, not as the page.
    expect(panelBox.width).toBeLessThan(300);

    expect(await getStyle(item, 'opacity')).toBe('0.5');
    await item.hover();
    await checkpoint('dropdown-item-hover', panel);
    expect(await getStyle(item, 'opacity')).toBe('1');
    await button.click();
    await panel.waitFor({ state: 'detached' });
    await settle(page);
    expect(await button.innerHTML()).toBe(icon);

    await button.click();
    await panel.waitFor();
    await page.mouse.click(800, 600);
    await panel.waitFor({ state: 'detached' });
  });

  test('a short screen: its items scroll', async ({ openStory }) => {
    const page = await openStory('ui-components-menudropdown--basic', {
      height: 600,
    });
    const { button, panel } = getParts(page);
    await button.click();
    await panel.waitFor();
    await leave(page);
    await checkpoint('dropdown-short', page.locator('body'));
    const panelBox = await getBox(panel);
    expect(panelBox.height).toBeLessThan(400);
    const first = panel.getByText('Пользователи');
    const last = panel.getByText('MidJourney');
    expect((await getBox(last)).y).toBeGreaterThan(
      panelBox.y + panelBox.height,
    );
    await first.hover();
    await page.mouse.wheel(0, 5000);
    await settle(page);
    const { y } = getCenter(await getBox(last));
    expect(y).toBeLessThan(panelBox.y + panelBox.height);
    await leave(page);
    await checkpoint('dropdown-short-end', panel);
  });

  test('disabled: opens nothing', async ({ openStory }) => {
    const page = await openStory('ui-components-menudropdown--basic');
    const { button, panel } = getParts(page);
    await setArgs(page, { disabled: true });
    await checkpoint('dropdown-disabled', button);
    expect(await button.isDisabled()).toBe(true);
    await button.click({ force: true });
    await settle(page);
    expect(await panel.count()).toBe(0);
  });

  test('a live resize to a phone', async ({ openStory }) => {
    const page = await openStory('ui-components-menudropdown--basic');
    const { button, panel } = getParts(page);
    await button.click();
    await panel.waitFor();
    await leave(page);
    await page.setViewportSize({ width: 900, height: 800 });
    await checkpoint('dropdown-tablet', page.locator('body'));
    await page.setViewportSize({ width: 375, height: 800 });
    await checkpoint('dropdown-phone', page.locator('body'));
    const box = await getBox(panel);
    expect(box.x).toBeGreaterThan(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
  });
});
