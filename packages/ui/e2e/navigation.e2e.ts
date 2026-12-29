import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getStyles,
  handleArg,
  hasFocus,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
} from './harness';

const lookProperties = [
  'background-color',
  'background-image',
  'border-top-color',
  'opacity',
] as const;

const getLook = async (locator: Locator, pseudo?: '::before') => {
  await settle(locator.page());
  return getStyles(locator, lookProperties, pseudo);
};

describe('Tab', () => {
  test('click makes it active and changes its look', async ({ openStory }) => {
    const page = await openStory('ui-components-tab-item--basic');
    const tab = page.getByRole('button', { name: 'Tab item' });
    await handleArg(page, 'onClick', { active: true });
    const idle = await getLook(tab);
    expect(await tab.getAttribute('aria-pressed')).toBe('false');
    expect(await getStyle(tab, 'cursor')).toBe('pointer');
    await checkpoint('tab-idle', tab);

    await tab.hover();
    expect(await getLook(tab)).not.toEqual(idle);
    await checkpoint('tab-hover', tab);

    await page.mouse.down();
    await settle(page);
    expect(await getStyle(tab, 'transform')).not.toBe('none');
    await checkpoint('tab-pressed', tab);
    await page.mouse.up();
    expect(await takeCalls(page)).toEqual(['onClick']);
    await page.locator('button[aria-pressed="true"]').waitFor();
    await checkpoint('tab-active-hover', tab);
    expect(await getStyle(tab, 'cursor')).toBe('default');
    const active = await getLook(tab);
    expect(active).not.toEqual(idle);

    // Only an inactive tab reacts to the mouse.
    await leave(page);
    expect(await getLook(tab)).toEqual(active);

    await setArgs(page, { active: false });
    await page.locator('button[aria-pressed="false"]').waitFor();
    expect(await getLook(tab)).toEqual(idle);
  });

  test('list: one active tab, Tab moves the focus along', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-tab-list--basic');
    const tabs = page.getByRole('button');
    expect(await tabs.count()).toBe(6);
    expect(
      await page.locator('button[aria-pressed="true"]:visible').count(),
    ).toBe(1);
    const list = tabs.first().locator('..');
    await checkpoint('tab-list', list);
    expect(await getLook(tabs.nth(0))).not.toEqual(await getLook(tabs.nth(1)));

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect(await hasFocus(tabs.nth(1))).toBe(true);
    await checkpoint('tab-list-focus', list);
    expect(await getStyle(tabs.nth(1), 'outline-style')).toBe('solid');
    expect(await getStyle(tabs.nth(2), 'outline-style')).toBe('none');
  });
});

describe('MenuTabs', () => {
  const getParts = (page: Page) => ({
    list: page.getByRole('tablist'),
    tabs: page.getByRole('tab'),
    // The line under the selected tab is the last child of the list.
    line: page.getByRole('tablist').locator('xpath=./*[last()]'),
  });
  const expectSelected = async (page: Page, index: number) => {
    const { tabs, line } = getParts(page);
    await settle(page);
    expect(
      await tabs.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('aria-selected')),
      ),
    ).toEqual([0, 1, 2].map((tab) => String(tab === index)));
    const [tabBox, lineBox] = await Promise.all([
      getBox(tabs.nth(index)),
      getBox(line),
    ]);
    expect(lineBox.x).toBeCloseTo(tabBox.x, 0);
    expect(lineBox.width).toBeCloseTo(tabBox.width, 0);
    expect(lineBox.y + lineBox.height).toBeCloseTo(tabBox.y + tabBox.height, 0);
  };

  test('click selects a tab, the line slides under it', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menutabs--basic');
    const { list, tabs } = getParts(page);
    await handleArg(page, 'onChangeValue');
    await expectSelected(page, 0);
    await checkpoint('menu-tabs-first', list);

    await tabs.nth(2).click();
    await expectSelected(page, 2);
    await checkpoint('menu-tabs-last-hover', list);
    await leave(page);
    await checkpoint('menu-tabs-last', list);

    await tabs.nth(1).click();
    await expectSelected(page, 1);
    expect(await takeCalls(page)).toEqual([
      'onChangeValue(tab3)',
      'onChangeValue(tab2)',
    ]);
  });

  test('hover: a line and a lighter text on an unselected tab only', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menutabs--basic');
    const { list, tabs } = getParts(page);
    const hoverLook = async (index: number) => {
      const text = tabs.nth(index).locator('span, p').first();
      await leave(page);
      await settle(page);
      const idle = await getStyle(text, 'color');
      await tabs.nth(index).hover();
      await settle(page);
      return {
        line: await getStyle(tabs.nth(index), 'content', '::before'),
        isTextChanged: (await getStyle(text, 'color')) !== idle,
      };
    };
    expect(await hoverLook(0)).toEqual({ line: 'none', isTextChanged: false });
    expect(await hoverLook(1)).toEqual({ line: '""', isTextChanged: true });
    await checkpoint('menu-tabs-hover', list);
  });

  test('keyboard: Tab focuses, Enter and Space select', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menutabs--basic');
    const { list, tabs } = getParts(page);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect(await hasFocus(tabs.nth(1))).toBe(true);
    await checkpoint('menu-tabs-focus', list);
    await page.keyboard.press('Enter');
    await expectSelected(page, 1);

    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expectSelected(page, 2);
    await checkpoint('menu-tabs-focus-selected', list);
  });
});

describe('ScrollableTabs', () => {
  const getTab = (page: Page, name: string) =>
    page.locator('button, a').filter({ hasText: name });

  test('buttons: click selects a tab, a second one clears it', async ({
    openStory,
  }) => {
    const page = await openStory(
      'ui-components-scrollabletabs--tabs-as-buttons',
    );
    const code = getTab(page, 'Генерация кода');
    const text = getTab(page, 'Генерация текста');
    const list = text.locator('..');
    const selected = await getLook(code, '::before');
    const idle = await getLook(text, '::before');
    expect(selected).not.toEqual(idle);
    await checkpoint('scrollable-tabs-idle', list);

    await text.hover();
    expect(await getLook(text, '::before')).not.toEqual(idle);
    await checkpoint('scrollable-tabs-hover', list);

    await text.click();
    await leave(page);
    expect(await text.getAttribute('aria-pressed')).toBe('true');
    expect(await code.getAttribute('aria-pressed')).toBe('false');
    expect(await getLook(text, '::before')).toEqual(selected);
    expect(await getLook(code, '::before')).toEqual(idle);
    await checkpoint('scrollable-tabs-selected', list);

    await text.click();
    await leave(page);
    expect(await text.getAttribute('aria-pressed')).toBe('false');
    expect(await getLook(text, '::before')).toEqual(idle);
  });

  test('links: the current one, hover', async ({ openStory }) => {
    const page = await openStory('ui-components-scrollabletabs--primary');
    const current = getTab(page, 'Генерация кода');
    const other = getTab(page, 'Синтез речи');
    const list = other.locator('..');
    expect(await current.getAttribute('aria-current')).toBe('page');
    expect(await other.getAttribute('aria-current')).toBeNull();
    const idle = await getLook(other, '::before');
    expect(await getLook(current, '::before')).not.toEqual(idle);
    await checkpoint('scrollable-tabs-links', list);

    await other.hover();
    expect(await getLook(other, '::before')).not.toEqual(idle);
    await checkpoint('scrollable-tabs-links-hover', list);
  });

  ['primary', 'secondary'].forEach((story) => {
    test(`${story}, narrow: the arrows scroll the list`, async ({
      openStory,
    }) => {
      const page = await openStory(`ui-components-scrollabletabs--${story}`, {
        width: 375,
      });
      const list = getTab(page, 'Генерация текста').locator('..');
      const root = list.locator('..');
      const left = page.getByRole('button').first();
      const right = page.getByRole('button').last();
      // The button has no size of its own, only its icon.
      const clickArrow = async (button: Locator) => {
        await button.locator('svg').click();
        await settle(page);
      };
      const getScroll = () =>
        list.evaluate(({ scrollLeft, scrollWidth, clientWidth }) => ({
          left: scrollLeft,
          isEnd: scrollWidth - scrollLeft <= clientWidth + 1,
        }));
      const getArrowOpacity = (button: Locator) =>
        getStyle(button.locator('..'), 'opacity');

      expect((await getScroll()).left).toBe(0);
      expect(await left.isDisabled()).toBe(true);
      expect(await right.isDisabled()).toBe(false);
      expect(await getArrowOpacity(left)).toBe('0');
      expect(await getArrowOpacity(right)).toBe('1');
      await checkpoint(`scrollable-tabs-${story}-start`, root);

      await clickArrow(right);
      const middle = await getScroll();
      expect(middle.left).toBeGreaterThan(0);
      expect(await left.isDisabled()).toBe(false);
      expect(await getArrowOpacity(left)).toBe('1');
      await checkpoint(`scrollable-tabs-${story}-middle`, root);

      // To the end: the right arrow hides.
      for (let i = 0; i < 6 && !(await getScroll()).isEnd; i++) {
        await clickArrow(right);
      }
      expect((await getScroll()).isEnd).toBe(true);
      expect(await right.isDisabled()).toBe(true);
      expect(await getArrowOpacity(right)).toBe('0');
      await checkpoint(`scrollable-tabs-${story}-end`, root);

      await clickArrow(left);
      expect((await getScroll()).isEnd).toBe(false);
      expect(await right.isDisabled()).toBe(false);
    });
  });
});

describe('SwitcherSelect', () => {
  test('click moves the slider under the option', async ({ openStory }) => {
    const page = await openStory('ui-components-switcherselect--basic');
    await handleArg(page, 'onChange');
    const group = page.getByRole('group');
    const slider = group.locator('[aria-hidden]');
    const api = page.getByRole('button', { name: 'api' });
    const dashboard = page.getByRole('button', { name: 'dashboard' });
    const expectSelected = async (selected: Locator, other: Locator) => {
      await settle(page);
      expect(await selected.getAttribute('aria-pressed')).toBe('true');
      expect(await other.getAttribute('aria-pressed')).toBe('false');
      const [sliderBox, optionBox] = await Promise.all([
        getBox(slider),
        getBox(selected),
      ]);
      expect(sliderBox.x).toBeCloseTo(optionBox.x, 0);
      expect(sliderBox.width).toBeCloseTo(optionBox.width, 0);
      expect(getCenter(sliderBox).y).toBeCloseTo(getCenter(optionBox).y, 0);
    };
    await expectSelected(api, dashboard);
    await checkpoint('switcher-first', group);

    await dashboard.click();
    await expectSelected(dashboard, api);
    await checkpoint('switcher-second', group);
    await dashboard.click();
    expect(await takeCalls(page)).toEqual(['onChange(1)']);

    await page.keyboard.press('Shift+Tab');
    expect(await hasFocus(api)).toBe(true);
    await checkpoint('switcher-focus', group);
    expect(await getStyle(api, 'outline-style')).toBe('solid');
    await page.keyboard.press('Enter');
    await expectSelected(api, dashboard);
    expect(await takeCalls(page)).toEqual(['onChange(0)']);
  });
});

describe('Paginator', () => {
  test('click on a page and on the arrows changes the page', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-paginator--basic');
    await handleArg(page, 'onChange', 'current');
    const root = page.getByRole('navigation');
    const buttons = root.locator('button');
    const current = root.locator('[aria-current="page"]');
    const getPages = async () =>
      (await buttons.allInnerTexts()).filter((text) => text !== '');
    const goTo = async (button: Locator, expected: number) => {
      await button.click();
      await expect.poll(() => current.innerText()).toBe(String(expected));
      await leave(page);
      await settle(page);
    };
    const getPageButton = (name: string) =>
      page.getByRole('button', { name, exact: true });

    expect(await current.innerText()).toBe('1');
    expect(await getPages()).toEqual(['1', '2', '3', '4', '...', '80']);
    const active = await getLook(current);
    const idle = await getLook(getPageButton('4'));
    expect(active).not.toEqual(idle);
    await checkpoint('paginator-first', root);

    await getPageButton('4').hover();
    await checkpoint('paginator-hover', root);

    await goTo(getPageButton('4'), 4);
    expect(await getPages()).toEqual(['1', '...', '3', '4', '5', '...', '80']);
    expect(await getLook(current)).toEqual(active);
    expect(await getLook(getPageButton('1'))).toEqual(idle);
    await checkpoint('paginator-middle', root);

    await goTo(buttons.last(), 5);
    await goTo(buttons.first(), 4);
    await goTo(getPageButton('80'), 80);
    await checkpoint('paginator-last', root);
    // Around the ends.
    await goTo(buttons.last(), 1);
    await goTo(buttons.first(), 80);
    expect(await takeCalls(page)).toEqual(
      [4, 5, 4, 80, 1, 80].map((value) => `onChange(${value})`),
    );

    // The current page and the ellipsis take no clicks.
    expect(await getStyle(current, 'pointer-events')).toBe('none');
    const ellipsis = root.getByText('...');
    expect(await getStyle(ellipsis, 'pointer-events')).toBe('none');
    const { x, y } = getCenter(await getBox(ellipsis));
    await page.mouse.click(x, y);
    await settle(page);
    expect(await takeCalls(page)).toEqual([]);
  });

  test('a single page: the arrows take no clicks', async ({ openStory }) => {
    const page = await openStory('ui-components-paginator--basic', {
      args: 'lastPage:1',
    });
    const root = page.getByRole('navigation');
    const arrows = root.locator('button[aria-disabled]');
    expect(await arrows.count()).toBe(2);
    expect(await getStyle(arrows.first(), 'pointer-events')).toBe('none');
    await checkpoint('paginator-single', root);
  });
});

describe('Breadcrumbs', () => {
  test('links react to the mouse and take the focus, the current page does not', async ({
    openStory,
  }) => {
    const page = await openStory('components-breadcrumbs--basic');
    const root = page.locator('#storybook-root');
    const links = page.getByRole('link');
    const current = page.getByText('GPT-4o');
    const isHoverChangingColor = async (locator: Locator) => {
      await leave(page);
      await settle(page);
      const idle = await getStyle(locator, 'color');
      await locator.hover();
      await settle(page);
      return (await getStyle(locator, 'color')) !== idle;
    };
    expect(await links.count()).toBe(2);
    await checkpoint('breadcrumbs-idle', root);

    expect(await isHoverChangingColor(current)).toBe(false);
    expect(await isHoverChangingColor(links.first())).toBe(true);
    await checkpoint('breadcrumbs-hover', root);

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect(await hasFocus(links.nth(1))).toBe(true);
    await checkpoint('breadcrumbs-focus', root);
  });
});
