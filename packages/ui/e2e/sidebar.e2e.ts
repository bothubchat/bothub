import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getStyles,
  getText,
  handleArg,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
  type OpenStory,
  type OpenStoryOptions,
} from './harness';

const transparent = 'rgba(0, 0, 0, 0)';
const turned = 'matrix(-1, 0, 0, -1, 0, 0)';

/** Its avatar is a picture from another site. */
const openSidebar = async (
  openStory: OpenStory,
  story: 'basic' | 'collapsed' | 'with-content' = 'basic',
  options?: OpenStoryOptions,
) => {
  const page = await openStory(`components-sidebar--${story}`, {
    offline: true,
    ...options,
  });
  if (story === 'with-content') {
    await setRows(page, 40);
  }
  return page;
};

const getToggle = (page: Page) => page.locator('button[aria-expanded]').first();

/** The box of the sidebar: the first element of the story or of its layout. */
const getRoot = (page: Page, story: 'alone' | 'with-content' = 'alone') =>
  page
    .locator(
      story === 'alone'
        ? '#storybook-root > div'
        : '#storybook-root > div > div',
    )
    .first();

/** The row of a chat, by its name. */
const getChat = (page: Page, name: string, index = 0) =>
  page
    .getByText(name, { exact: true })
    .nth(index)
    .locator('xpath=ancestor::div[2]');

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

interface Element {
  type(props: object): Element;
  props: Record<string, unknown> & { children: Element[] };
}

/**
 * The list of the story with other chats: `count` of them, the first ones
 * with the props given, which no story has.
 */
const setRows = async (
  page: Page,
  count: number,
  props: Record<string, unknown>[] = [],
) => {
  await page.evaluate(
    ([length, rowProps]) => {
      const { storyStoreValue } = window.__STORYBOOK_PREVIEW__;
      const storyId = new URLSearchParams(window.location.search).get('id')!;
      const args = storyStoreValue.args.get(storyId) as {
        children: Element & { original?: Element };
        deleteButton: Element;
      };
      const list = args.children.original ?? args.children;
      window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
        storyId,
        updatedArgs: {
          children: {
            ...list,
            original: list,
            // The component of the story renders a list of chats.
            type: () => {
              const rendered = list.type({ count: length });
              return {
                ...rendered,
                props: {
                  ...rendered.props,
                  children: rendered.props.children.map((row, index) => ({
                    ...row,
                    props: { ...row.props, ...rowProps[index] },
                  })),
                },
              };
            },
          },
        },
      });
    },
    [count, props] as const,
  );
  await settle(page);
};

describe('collapse and expand', () => {
  test('a click changes the width, the content moves aside', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory, 'with-content');
    const root = getRoot(page, 'with-content');
    const toggle = getToggle(page);
    const content = root.locator('xpath=following-sibling::div');
    const row = getChat(page, 'Чат 1');
    await leave(page);
    await checkpoint('sidebar-open', page.locator('body'));
    const open = await getBox(root);
    expect(await toggle.getAttribute('aria-expanded')).toBe('true');
    await row.evaluate((node) => {
      node.setAttribute('data-e2e-same', '');
    });

    await toggle.hover();
    await checkpoint('sidebar-toggle-hover', toggle);
    await toggle.click();
    await leave(page);
    await checkpoint('sidebar-collapsed', page.locator('body'));
    const collapsed = await getBox(root);
    expect(collapsed.width).toBeLessThan(open.width / 3);
    expect((await getBox(content)).x).toBeCloseTo(
      collapsed.x + collapsed.width + 16,
      -1,
    );
    expect(await toggle.getAttribute('aria-expanded')).toBe('false');
    // Square rows with an icon only; the same elements, not new ones.
    const rowBox = await getBox(row);
    expect(rowBox.width).toBeCloseTo(rowBox.height, 0);
    expect(await page.locator('[data-e2e-same]').count()).toBe(1);
    expect(
      (await getBox(page.getByText('Чат 1', { exact: true }))).width,
    ).toBeLessThanOrEqual(1);
    expect(await page.getByPlaceholder('Поиск').count()).toBe(0);

    await toggle.click();
    await leave(page);
    await settle(page);
    expect(await getBox(root)).toEqual(open);
    expect(await page.locator('[data-e2e-same]').count()).toBe(1);
  });

  test('only the edge of the panel moves', async ({ openStory }) => {
    const page = await openSidebar(openStory, 'with-content');
    const root = getRoot(page, 'with-content');
    const toggle = getToggle(page);
    // Not started by themselves: a busy machine would be late for them.
    await page.evaluate(() => {
      const { animate } = Element.prototype;
      Element.prototype.animate = function animatePaused(...args) {
        const animation = animate.apply(this, args);
        animation.pause();
        return animation;
      };
    });
    /**
     * The middle of the animations, 150 of 300 ms, as styles: a screenshot
     * may still have another frame of a paused animation.
     */
    const showMiddle = () =>
      root.evaluate((node) => {
        const animations = [
          ...node.getAnimations(),
          ...node.firstElementChild!.getAnimations(),
        ];
        animations.forEach((animation) => {
          animation.currentTime = 150;
          animation.commitStyles();
        });
        animations.forEach((animation) => animation.cancel());
        return animations.length;
      });
    const finish = () =>
      root.evaluate((node) =>
        [node, node.firstElementChild as HTMLElement].forEach((element) =>
          ['transform', 'width', 'padding-right'].forEach((property) =>
            (element as HTMLElement).style.removeProperty(property),
          ),
        ),
      );
    const { x, width } = await getBox(root);
    await toggle.click();
    // The edge, the panel against it, and both kept wide until the end.
    expect(await showMiddle()).toBe(4);
    await leave(page);
    await checkpoint('sidebar-closing', page.locator('body'));
    const middle = await getBox(root);
    expect(middle.x).toBeLessThan(x);
    expect(middle.width).toBeCloseTo(width, 0);
    await finish();
    await settle(page);
    expect((await getBox(root)).x).toBe(x);

    await toggle.click();
    expect(await showMiddle()).toBe(2);
    await leave(page);
    await checkpoint('sidebar-opening', page.locator('body'));
    await finish();
    await settle(page);
    expect(await getBox(root)).toMatchObject({ x, width });
  });

  test('controlled: calls the parent; hidden', async ({ openStory }) => {
    const page = await openSidebar(openStory, 'basic', {
      args: 'open:!true',
    });
    const toggle = getToggle(page);
    const root = getRoot(page);
    await handleArg(page, 'onOpen');
    await toggle.click();
    await settle(page);
    expect(await takeCalls(page)).toEqual(['onOpen(false)']);
    expect(await toggle.getAttribute('aria-expanded')).toBe('true');
    await setArgs(page, { isHide: true });
    await settle(page);
    expect(await root.getAttribute('aria-hidden')).toBe('true');
    expect(await root.evaluate(({ clientWidth }) => clientWidth)).toBe(0);
  });

  test('the collapsed story, light theme', async ({ openStory }) => {
    for (const theme of ['dark', 'light'] as const) {
      const page = await openSidebar(openStory, 'collapsed', { theme });
      await leave(page);
      await checkpoint(`collapsed-${theme}`, page.locator('body'));
      const root = getRoot(page);
      // Only the avatar of the user.
      expect(await page.getByText('Артём').count()).toBe(0);
      expect(await root.locator('img[alt="Артём"]').count()).toBe(1);
      const open = await openSidebar(openStory, 'basic', { theme });
      await leave(open);
      await checkpoint(`open-${theme}`, open.locator('body'));
    }
  });
});

describe('chats', () => {
  test('hover, the active one, a tooltip of a cut name', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory);
    const root = getRoot(page);
    const long = page.getByText(/^ЧатЧат/).first();
    const idle = getChat(page, 'Чат', 1);
    const active = getChat(page, 'Чат', 0);
    expect(await active.getAttribute('aria-current')).toBe('page');
    expect(await getBackground(idle)).toBe(transparent);
    expect(await getBackground(active)).not.toBe(transparent);

    await idle.hover({ position: { x: 60, y: 10 } });
    await checkpoint('chat-hover', root);
    expect(await getBackground(idle)).toBe(await getBackground(active));
    // A line at the left edge.
    const line = await getStyles(
      idle,
      ['border-left-style', 'border-left-width'],
      '::before',
    );
    expect(line['border-left-style']).toBe('solid');
    expect(await page.getByRole('tooltip').count()).toBe(0);

    await long.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('chat-tooltip', page.locator('body'));
    expect((await tooltip.innerText()).length).toBeGreaterThan(80);
    expect(await getStyle(long, 'text-overflow')).toBe('ellipsis');
    await leave(page);
    await tooltip.waitFor({ state: 'detached' });
  });

  test('collapsed: the name is in a tooltip', async ({ openStory }) => {
    const page = await openSidebar(openStory, 'with-content');
    const toggle = getToggle(page);
    await toggle.click();
    await settle(page);
    const row = getChat(page, 'Чат 5');
    const active = getChat(page, 'Чат 3');
    await row.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('collapsed-chat-hover', page.locator('body'));
    expect(await getText(tooltip)).toBe('Чат 5');
    const [rowBox, tooltipBox] = await Promise.all([
      getBox(row),
      // Without the space between it and the row.
      getBox(tooltip.locator('span').first()),
    ]);
    expect(tooltipBox.x).toBeGreaterThanOrEqual(rowBox.x + rowBox.width);
    expect(getCenter(tooltipBox).y).toBeCloseTo(getCenter(rowBox).y, -1);
    expect(await getBackground(row)).toBe(transparent);
    expect(await getBackground(active)).not.toBe(transparent);
  });

  test('the actions of one: open, hover, closed by a press or a scroll', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory, 'with-content');
    const root = getRoot(page, 'with-content');
    const dots = getChat(page, 'Чат 4').getByRole('button').first();
    const action = page.getByRole('button', { name: 'Редактировать' });
    await dots.click();
    await action.waitFor();
    await leave(page);
    await checkpoint('chat-actions', page.locator('body'));
    const list = action.locator('xpath=../..');
    const [dotsBox, listBox] = await Promise.all([getBox(dots), getBox(list)]);
    expect(listBox.y).toBeGreaterThan(dotsBox.y + dotsBox.height);
    expect(listBox.x + listBox.width).toBeCloseTo(
      dotsBox.x + dotsBox.width,
      -1,
    );
    expect(await getBackground(action)).toBe(transparent);
    await action.hover();
    await checkpoint('chat-actions-hover', list);
    expect(await getBackground(action)).not.toBe(transparent);

    // The dots again, a press outside, a scroll of the chats.
    await dots.click();
    await action.waitFor({ state: 'detached' });
    await dots.click();
    await action.waitFor();
    await page.mouse.click(700, 500);
    await action.waitFor({ state: 'detached' });
    await dots.click();
    await action.waitFor();
    await settle(page);
    const box = await getBox(root);
    await page.mouse.move(box.x + 100, box.y + 400);
    await page.mouse.wheel(0, 100);
    await action.waitFor({ state: 'detached' });
  });

  test('a long list scrolls under the head, shadows at its ends', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory, 'with-content');
    const root = getRoot(page, 'with-content');
    const first = getChat(page, 'Чат 1');
    const user = page.getByText('Артём');
    const scroller = first.locator(
      'xpath=ancestor::div[following-sibling::div[.//span]][1]',
    );
    const getShadows = async () => {
      await settle(page);
      return scroller.evaluate(
        (node) =>
          [...node.nextElementSibling!.children]
            .map((shadow) => getComputedStyle(shadow.firstElementChild!))
            .filter(({ opacity }) => opacity === '1').length,
      );
    };
    const before = { first: await getBox(first), user: await getBox(user) };
    expect(await getShadows()).toBe(1);
    await first.hover();
    await page.mouse.wheel(0, 300);
    await settle(page);
    expect((await getBox(first)).y).toBeCloseTo(before.first.y - 300, 0);
    expect(await getBox(user)).toEqual(before.user);
    expect(await getShadows()).toBe(2);
    await leave(page);
    await checkpoint('chats-scrolled', root);
    await page.mouse.move(before.first.x + 50, before.first.y + 50);
    await page.mouse.wheel(0, 5000);
    expect(await getShadows()).toBe(1);
    await leave(page);
    await checkpoint('chats-scrolled-end', root);
    const last = await getBox(getChat(page, 'Чат 40'));
    expect(last.y + last.height).toBeLessThanOrEqual(before.user.y);
  });

  test('a queue of prompts: the percent, the line under a name', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory, 'with-content');
    const root = getRoot(page, 'with-content');
    await setRows(page, 6, [
      { promtQueue: true, progress: { max: 10, value: 3 } },
      { promtQueue: true, progress: { max: 10, value: 10 } },
      { promtQueue: true, progress: { max: 0, value: 0 } },
      { promtQueue: true },
      { skeleton: true },
    ]);
    await leave(page);
    await checkpoint('chats-queue', root);
    expect(await page.getByText('30%').isVisible()).toBe(true);
    const row = getChat(page, 'Чат 1');
    const line = row.locator('xpath=./div[2]');
    const [lineBox, rowBox] = [await getBox(line), await getBox(row)];
    expect(lineBox.y).toBeGreaterThan(rowBox.y + rowBox.height / 2);
    expect(
      parseFloat(await getStyle(line, 'width', '::before')) / lineBox.width,
    ).toBeCloseTo(0.3, 1);

    await getToggle(page).click();
    await leave(page);
    await checkpoint('chats-queue-collapsed', root);
    expect(await page.getByText('30%').isVisible()).toBe(false);
    expect(await line.isVisible()).toBe(false);
  });

  test('while they are edited: handles instead of the actions', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory, 'with-content');
    const root = getRoot(page, 'with-content');
    await setRows(page, 6, [{ checkbox: 'V', dragAriaLabel: 'Перетащить' }]);
    // The parts of an app switch it through the context, no story does.
    await root.evaluate((node) => {
      interface Fiber {
        return: Fiber | null;
        memoizedProps?: { value?: { setIsEdit?(isEdit: boolean): void } };
      }
      const element = node.querySelector('button')!;
      const key = Object.keys(element).find((name) =>
        name.startsWith('__reactFiber$'),
      ) as keyof typeof element;
      let fiber = element[key] as unknown as Fiber | null;
      while (fiber && !fiber.memoizedProps?.value?.setIsEdit) {
        fiber = fiber.return;
      }
      fiber!.memoizedProps!.value!.setIsEdit!(true);
    });
    const row = getChat(page, 'Чат 1');
    const handle = page.getByText('Чат 1', { exact: true }).locator('xpath=..');
    await leave(page);
    await expect.poll(() => getStyle(handle, 'cursor')).toBe('grab');
    await checkpoint('chats-edited', root);
    expect(await row.getByRole('button').count()).toBe(1);
    expect(await page.getByText('V', { exact: true }).isVisible()).toBe(true);
    await getChat(page, 'Чат 2').hover();
    await checkpoint('chats-edited-hover', root);
    await getToggle(page).click();
    await leave(page);
    await checkpoint('chats-edited-collapsed', root);
    expect(await page.getByText('V', { exact: true }).isVisible()).toBe(false);
  });
});

describe('groups', () => {
  const getGroup = (page: Page, name: string, index = 0) => {
    const head = page
      .getByText(name, { exact: true })
      .nth(index)
      .locator('xpath=..');
    return {
      head,
      list: head.locator('xpath=following-sibling::div'),
      arrow: head.locator('xpath=./*[local-name()="svg"]').last(),
    };
  };

  test('a click opens and closes one', async ({ openStory }) => {
    const page = await openSidebar(openStory, 'basic', { height: 1100 });
    const root = getRoot(page);
    const { head, list, arrow } = getGroup(page, 'Чаты');
    const next = getGroup(page, 'Пресеты').head;
    await head.scrollIntoViewIfNeeded();
    await leave(page);
    expect(await list.count()).toBe(0);
    expect(await getBackground(head)).toBe(transparent);
    await head.hover();
    await checkpoint('group-hover', root);
    expect(await getBackground(head)).not.toBe(transparent);
    const before = (await getBox(next)).y - (await getBox(head)).y;

    await head.click();
    await list.waitFor();
    await leave(page);
    await settle(page);
    await head.scrollIntoViewIfNeeded();
    await checkpoint('group-open', root);
    expect(await getStyle(arrow, 'transform')).toBe(turned);
    expect(await list.locator('[aria-current="page"]').count()).toBe(1);
    expect((await getBox(next)).y - (await getBox(head)).y).toBeCloseTo(
      before + (await getBox(list)).height + 8,
      -1,
    );
    await head.click();
    await list.waitFor({ state: 'detached' });
    await leave(page);
    await settle(page);
    expect(await getStyle(arrow, 'transform')).not.toBe(turned);
    expect((await getBox(next)).y - (await getBox(head)).y).toBeCloseTo(
      before,
      0,
    );
  });

  test('its actions do not open it; a tooltip of a long name', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory, 'basic', { height: 1100 });
    const { head, list } = getGroup(page, 'Чаты');
    await head.scrollIntoViewIfNeeded();
    await head.getByRole('button').click();
    const action = page.getByRole('button', { name: 'Редактировать' });
    await action.waitFor();
    await leave(page);
    await checkpoint('group-actions', page.locator('body'));
    expect(await list.count()).toBe(0);
    await action.click();
    expect(await list.count()).toBe(0);
    await page.mouse.click(900, 500);
    await action.waitFor({ state: 'detached' });

    const long = page.getByText(/^Чат1222/);
    await long.scrollIntoViewIfNeeded();
    await settle(page);
    await long.hover();
    await checkpoint('group-long-name', page.locator('body'));
    // The names that fit have none.
    await head.hover();
    await settle(page);
    expect(await page.getByRole('tooltip').count()).toBe(0);
  });

  test('collapsed: a click opens the sidebar with the group', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory, 'collapsed', { height: 1100 });
    const toggle = getToggle(page);
    const root = getRoot(page);
    // After the four skeletons.
    const group = root.locator('div > button:only-child').filter({
      has: page.locator('svg'),
    });
    const folder = group.nth(1);
    await folder.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('collapsed-group-hover', page.locator('body'));
    expect(await getText(tooltip)).toBe('Чаты');
    await folder.click();
    await expect.poll(() => toggle.getAttribute('aria-expanded')).toBe('true');
    await leave(page);
    await settle(page);
    const { list } = getGroup(page, 'Чаты');
    expect(await list.isVisible()).toBe(true);
    // And stays open in a collapsed one.
    await toggle.click();
    await leave(page);
    await checkpoint('collapsed-group-open', page.locator('body'));
  });
});

describe('the head', () => {
  test('the language: a list under the button', async ({ openStory }) => {
    const page = await openSidebar(openStory);
    const root = getRoot(page);
    const button = page.getByRole('button', { name: 'ru', exact: true });
    const list = button.locator('xpath=following-sibling::div/ul');
    const items = list.getByRole('listitem');
    const text = button.locator('span');
    await leave(page);
    const idle = await getStyle(text, 'color');
    await button.hover();
    await checkpoint('sidebar-lang-hover', button);
    const accent = await getStyle(text, 'color');
    expect(accent).not.toBe(idle);
    await button.click();
    await list.waitFor();
    await leave(page);
    await checkpoint('sidebar-lang-open', root);
    expect(await items.allInnerTexts()).toEqual(['RU', 'EN', 'ES', 'DE', 'FR']);
    expect(await getStyle(text, 'color')).toBe(accent);
    expect(await getStyle(button.locator('svg').last(), 'transform')).toBe(
      turned,
    );
    expect((await getBox(list)).y).toBeGreaterThan(
      (await getBox(button)).y + (await getBox(button)).height,
    );
    const plain = await getStyle(items.nth(1), 'color');
    await items.nth(2).hover();
    await checkpoint('sidebar-lang-item-hover', list);
    expect(await getStyle(items.nth(2), 'color')).not.toBe(plain);
    await items.nth(2).click();
    await list.waitFor({ state: 'detached' });
    await button.click();
    await list.waitFor();
    await page.mouse.click(800, 500);
    await list.waitFor({ state: 'detached' });
    await leave(page);
    await settle(page);
    expect(await getStyle(text, 'color')).toBe(idle);
  });

  test('the menu of an open and of a collapsed sidebar', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory);
    const toggle = getToggle(page);
    const root = getRoot(page);
    const items = page.locator('[data-test="sidebar-menu-item"]');
    // The last one of the head.
    const button = page
      .getByRole('button', { name: 'ru', exact: true })
      .locator('xpath=../following-sibling::div/button');
    expect(await items.count()).toBe(0);
    await button.click();
    await items.first().waitFor();
    await leave(page);
    await checkpoint('sidebar-menu-open', root);
    expect(await items.count()).toBe(10);
    const [listBox, rootBox] = await Promise.all([
      getBox(items.first().locator('xpath=..')),
      getBox(root),
    ]);
    expect(listBox.width).toBeGreaterThan(rootBox.width * 0.85);
    expect(await items.first().getByText('Чаты').first().isVisible()).toBe(
      true,
    );
    await items.nth(2).hover();
    await checkpoint('sidebar-menu-hover', root);
    // The tooltips are for a collapsed one.
    expect(
      await getStyle(items.nth(2).locator('xpath=./div[2]'), 'visibility'),
    ).toBe('hidden');
    await page.mouse.click(800, 500);
    await items.first().waitFor({ state: 'detached' });

    await toggle.click();
    await settle(page);
    await toggle.locator('xpath=following-sibling::div/button').first().click();
    await items.first().waitFor();
    await items.nth(2).hover();
    await checkpoint('collapsed-menu-hover', page.locator('body'));
    const getTooltip = (index: number) =>
      items.nth(index).locator('xpath=./div[2]');
    // All of them are shown, the one under the mouse nearer.
    const [own, other] = await Promise.all([
      getStyles(getTooltip(2), ['opacity', 'left']),
      getStyles(getTooltip(3), ['opacity', 'left']),
    ]);
    expect(own.opacity).toBe('1');
    expect(other.opacity).toBe('0.8');
    expect(parseFloat(own.left)).toBeLessThan(parseFloat(other.left));
    await leave(page);
    await settle(page);
    expect(await getStyle(getTooltip(2), 'opacity')).toBe('0');
    await checkpoint('collapsed-menu', page.locator('body'));
  });

  test('the buttons and the search', async ({ openStory }) => {
    const page = await openSidebar(openStory);
    const root = getRoot(page);
    const search = page.getByPlaceholder('Поиск');
    // Before the toggle, which is after them in the same line.
    const buttons = getToggle(page)
      .locator('xpath=../preceding-sibling::div')
      .getByRole('button');
    expect(await buttons.count()).toBe(4);
    for (const [index, button] of (await buttons.all()).entries()) {
      await button.hover();
      if (index === 0) {
        await page.getByRole('tooltip').waitFor();
      }
      await checkpoint(`sidebar-button-${index}`, page.locator('body'));
    }
    await search.click();
    await page.keyboard.type('Чат');
    await leave(page);
    await checkpoint('sidebar-search', root);
    expect(await search.inputValue()).toBe('Чат');
  });
});

describe('the user', () => {
  test('hover and press of the tariff button, of the log out one', async ({
    openStory,
  }) => {
    const page = await openSidebar(openStory);
    const card = page.getByText('Артём').locator('xpath=ancestor::div[4]');
    const tariff = page.getByRole('button', { name: /Обновить тариф/ });
    await leave(page);
    await checkpoint('user-idle', card);
    expect(await getText(card)).toContain('9 012 000 000 CAPS');
    await tariff.hover();
    await checkpoint('user-tariff-hover', card);
    expect(await getStyles(tariff, ['filter', 'cursor'])).toEqual({
      filter: 'brightness(0.8)',
      cursor: 'pointer',
    });
    await page.mouse.down();
    await checkpoint('user-tariff-pressed', card);
    expect(await getStyle(tariff, 'filter')).toBe('brightness(0.7)');
    await page.mouse.up();

    const logout = card.locator('button').first();
    const icon = logout.locator('path').first();
    const red = await getStyle(icon, 'fill');
    await logout.hover();
    await checkpoint('user-logout-hover', card);
    // Always red.
    expect(await getStyle(icon, 'fill')).toBe(red);
  });
});

describe('a tablet and a phone', () => {
  test('a drawer over the page, shown by the parent', async ({ openStory }) => {
    for (const [name, size] of [
      ['tablet', { width: 900, height: 800 }],
      ['phone', { width: 375, height: 800 }],
    ] as const) {
      const page = await openSidebar(openStory, 'basic', size);
      const root = getRoot(page);
      const closed = await getBox(root);
      expect(closed.x + closed.width).toBeLessThan(16);
      await checkpoint(`sidebar-${name}-closed`, page.locator('body'));
      await setArgs(page, { isOpenOnTablet: true });
      await settle(page);
      await leave(page);
      await checkpoint(`sidebar-${name}-open`, page.locator('body'));
      const open = await getBox(root);
      expect(open.x).toBe(16);
      if (name === 'phone') {
        // The whole width, square corners.
        expect(open.width).toBe(
          (await getBox(page.locator('#storybook-root'))).width,
        );
        expect(await getStyle(root, 'border-top-left-radius')).toBe('0px');
      } else {
        expect(open.width).toBeLessThan(500);
      }
      // Its head and the button to collapse are for a desktop.
      expect(
        await page.getByRole('button', { name: 'ru', exact: true }).count(),
      ).toBe(0);
      expect(await getToggle(page).isVisible()).toBe(false);
      expect(await page.getByPlaceholder('Поиск').isVisible()).toBe(true);
    }
  });

  test('a live resize', async ({ openStory }) => {
    const page = await openSidebar(openStory, 'with-content');
    const root = getRoot(page, 'with-content');
    const widths: number[] = [];
    for (const width of [1600, 1280, 1000, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await settle(page);
      widths.push(Math.round((await getBox(root)).width));
    }
    expect(new Set(widths).size).toBe(4);
    await page.setViewportSize({ width: 1600, height: 800 });
    await leave(page);
    await checkpoint('sidebar-1600', page.locator('body'));
  });
});
