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
  hasFocus,
  holdTimeouts,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
} from './harness';

const phone = { width: 375, height: 800 };
const touchPhone = { ...phone, touch: true };
const transparent = 'rgba(0, 0, 0, 0)';

const item = (name: string) => `components-message-item--${name}`;

/** The parts of a message, by their place around its content. */
const getParts = (page: Page, index = 0) => {
  const content = page.locator('[data-message-content]').nth(index);
  const bubble = content.locator('xpath=../../..');
  const block = bubble.locator('xpath=..');
  const row = block.locator('xpath=following-sibling::*[1]');
  const grid = block.locator('xpath=..');
  return {
    content,
    /** The colored box of a user's message. */
    bubble,
    /** The whole message, without the buttons under it. */
    grid,
    /** With the buttons, as wide as the page. */
    message: grid.locator('xpath=../../..'),
    avatar: grid.locator('xpath=./div[.//img or .//svg][1]'),
    /** The line under the text: the actions, the versions, the price, time. */
    row,
    copy: row.getByRole('button').first(),
    more: row.locator('button[aria-haspopup="menu"]'),
    menu: page.getByRole('menu'),
  };
};

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

/** The drawing of an icon, to tell the one of a copied text. */
const getIcon = (locator: Locator) =>
  locator.locator('svg').first().innerHTML();

/** The mouse opens the menu when it is over its button. */
const openMenu = async (page: Page) => {
  const { more, menu } = getParts(page);
  await more.hover();
  await menu.waitFor();
  await settle(page);
};

const getOption = (page: Page, text: string) =>
  page.getByRole('menu').getByRole('menuitem', { name: text, exact: true });

/**
 * In the apps a list is as high as its place on the page; in the story it is
 * as high as its messages, and the page scrolls.
 */
const getList = (page: Page) => {
  const list = page.locator('[data-openreplay-masked]');
  return {
    list,
    scroller: list.locator('xpath=./div[1]'),
    /** Under the messages, over the scrolling part. */
    toBottom: list.locator('xpath=./button'),
  };
};
const setHeight = async (page: Page, height: number) => {
  const { list, scroller } = getList(page);
  await list.evaluate((node, value) => {
    node.style.height = `${value}px`;
  }, height);
  // Where a chat opens.
  await scroller.evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await settle(page);
};

describe('Message: the layout', () => {
  test('an answer: the avatar at the left, above the text on a phone', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-addon'));
    const { content, grid, avatar, row } = getParts(page);
    const name = page.getByText('Claude Sonnet 4.6');
    const getLayout = async (width: number) => {
      await page.setViewportSize({ width, height: 800 });
      await leave(page);
      await checkpoint(`answer-${width}`, page.locator('body'));
      return {
        content: await getBox(content),
        avatar: await getBox(avatar),
        name: await getBox(name),
        row: await getBox(row),
        grid: await getBox(grid),
      };
    };
    const desktop = await getLayout(1280);
    expect(desktop.avatar.x).toBe(desktop.grid.x);
    expect(desktop.content.x).toBeGreaterThan(
      desktop.avatar.x + desktop.avatar.width,
    );
    expect(desktop.name.x).toBeCloseTo(desktop.content.x, 0);
    // The whole width, the time at the far edge.
    expect(desktop.content.x + desktop.content.width).toBeCloseTo(
      desktop.grid.x + desktop.grid.width,
      0,
    );
    const time = row.locator('xpath=./div').last();
    const timeBox = await getBox(time);
    expect(timeBox.x + timeBox.width).toBeCloseTo(1280 - 16, 0);

    const tablet = await getLayout(900);
    expect(tablet.content.x).toBeGreaterThan(
      tablet.avatar.x + tablet.avatar.width,
    );

    const mobile = await getLayout(375);
    expect(mobile.content.x).toBe(mobile.avatar.x);
    expect(mobile.content.y).toBeGreaterThan(
      mobile.avatar.y + mobile.avatar.height,
    );
    expect(mobile.avatar.width).toBeLessThan(desktop.avatar.width);
    expect(getCenter(mobile.name).y).toBeCloseTo(
      getCenter(mobile.avatar).y,
      -1,
    );
  });

  test('without a name: no avatar on a phone', async ({ openStory }) => {
    const page = await openStory(item('assistant'));
    const { avatar, content } = getParts(page);
    await checkpoint('answer-without-name', page.locator('body'));
    expect(await avatar.isVisible()).toBe(true);
    // The picture is level with the first line.
    expect((await getBox(content)).y).toBeCloseTo((await getBox(avatar)).y, -1);
    await page.setViewportSize(phone);
    await checkpoint('answer-without-name-phone', page.locator('body'));
    expect(await avatar.isVisible()).toBe(false);
    expect((await getBox(content)).x).toBe(16);
  });

  test("a user's message: a bubble at the right, not wider than 82%", async ({
    openStory,
  }) => {
    const page = await openStory(item('user'));
    const { bubble, avatar } = getParts(page);
    await leave(page);
    await checkpoint('user-1280', page.locator('body'));
    const short = await getBox(bubble);
    expect(short.x + short.width).toBeCloseTo(1280 - 16, 0);
    expect(short.width).toBeLessThan(150);
    expect(await avatar.isVisible()).toBe(false);
    expect(await getStyle(bubble, 'background-color')).not.toBe(transparent);
    // One corner, the one of the author, isn't round.
    const corners = await getStyles(bubble, [
      'border-top-left-radius',
      'border-top-right-radius',
      'border-bottom-right-radius',
      'border-bottom-left-radius',
    ]);
    expect(new Set(Object.values(corners)).size).toBe(2);
    expect(corners['border-bottom-right-radius']).not.toBe(
      corners['border-top-left-radius'],
    );

    await setArgs(page, {
      name: 'Артём',
      children: `${'Длинное сообщение в несколько строк. '.repeat(20)}\n\nИ ещё абзац, 6 > 5`,
    });
    await page.getByText('Артём').waitFor();
    for (const [width, share] of [
      [1280, 0.82],
      [900, 0.82],
      [375, 0.86],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      await leave(page);
      await checkpoint(`user-long-${width}`, page.locator('body'));
      const box = await getBox(bubble);
      expect(box.width / (width - 32)).toBeCloseTo(share, 1);
      expect(box.x + box.width).toBeCloseTo(width - 16, 0);
      const nameBox = await getBox(page.getByText('Артём'));
      expect(nameBox.x + nameBox.width).toBeCloseTo(width - 16, 0);
    }
  });

  (
    [
      ['green', 'gpt-3'],
      ['purple', 'gpt-4'],
      ['default', 'claude-2'],
    ] as const
  ).forEach(([color, story]) => {
    test(`${color}: the name, the tag, the avatar; the bubble of a user`, async ({
      openStory,
    }) => {
      const page = await openStory(item(story));
      const { message, bubble } = getParts(page);
      const name = page.getByText(/^(ChatGPT|Claude 2)$/);
      const color0 = await getStyle(name, 'color');
      await checkpoint(`answer-${color}`, message);
      expect(await getStyle(bubble, 'background-color')).toBe(transparent);

      await setArgs(page, { variant: 'user' });
      await leave(page);
      await checkpoint(`user-${color}`, message);
      expect(await getStyle(bubble, 'background-color')).not.toBe(transparent);
      // A caption over a bubble, not a heading.
      expect(await getStyle(name, 'font-weight')).toBe('500');
      if (color === 'default') {
        expect(await getStyle(name, 'color')).not.toBe(color0);
      } else {
        expect(await getStyle(name, 'color')).toBe(color0);
      }
    });
  });

  test('a color of its own, a message chosen for a fork', async ({
    openStory,
  }) => {
    const page = await openStory(item('user'));
    const { bubble, message } = getParts(page);
    await setArgs(page, { color: 'rgb(0, 128, 0)' });
    await leave(page);
    await checkpoint('user-own-color', message);
    expect(await getStyle(bubble, 'background-color')).toBe('rgb(0, 128, 0)');
    expect(await getStyle(message, 'outline-style')).toBe('none');
    await setArgs(page, { forkSelected: true });
    await checkpoint('user-fork-selected', page.locator('body'));
    expect(await getStyle(message, 'outline-style')).toBe('dashed');
  });

  test('only attachments: no empty bubble under them', async ({
    openStory,
  }) => {
    const page = await openStory(item('files'));
    const { bubble, grid } = getParts(page);
    expect(await bubble.isVisible()).toBe(true);
    const { height } = await getBox(grid);
    await setArgs(page, { children: null });
    await leave(page);
    await checkpoint('user-attachments-only', page.locator('body'));
    expect(await bubble.isVisible()).toBe(false);
    expect((await getBox(grid)).height).toBeLessThan(height - 30);
  });

  test('skeletons and the loader', async ({ openStory }) => {
    const answer = await openStory(item('skeleton'));
    const { row, message } = getParts(answer);
    await checkpoint('answer-skeleton', message);
    // No actions yet.
    expect(await row.getByRole('button').count()).toBe(0);
    await setArgs(answer, { skeleton: false, loader: true });
    await checkpoint('answer-loader', message);
    expect(
      await getParts(answer).content.locator('svg, span').count(),
    ).toBeGreaterThan(0);

    const user = await openStory(item('user-skeleton'));
    await checkpoint('user-skeleton', getParts(user).message);
  });

  test('typing: a blinking cursor after the text', async ({ openStory }) => {
    const page = await openStory(item('typing'));
    const { content, message } = getParts(page);
    const paragraph = content.locator('p').last();
    await checkpoint('answer-typing', message);
    const cursor = await getStyles(
      paragraph,
      ['content', 'width', 'height', 'animation-iteration-count'],
      '::after',
    );
    expect(cursor.content).toBe('""');
    expect(cursor['animation-iteration-count']).toBe('infinite');
    expect(parseFloat(cursor.height)).toBeGreaterThan(
      parseFloat(cursor.width) * 2,
    );
    await setArgs(page, { typing: false });
    await settle(page);
    expect(await getStyle(paragraph, 'content', '::after')).toBe('none');
  });

  test('the progress badge in an answer and in a bubble', async ({
    openStory,
  }) => {
    const page = await openStory(item('badge'));
    const { message, content } = getParts(page);
    const badge = content.locator('xpath=./*').last();
    expect(await getText(badge)).toBe('ChatGPT генерирует...');
    const text = badge.getByText('ChatGPT');
    const looks: string[] = [];
    for (const color of ['default', 'green', 'purple']) {
      await setArgs(page, { color });
      await checkpoint(`badge-${color}`, message);
      looks.push(await getStyle(text, 'color'));
    }
    expect(looks[1]).not.toBe(looks[0]);
    expect(looks[2]).not.toBe(looks[0]);

    const voice = await openStory(item('voice-processing'));
    await leave(voice);
    await checkpoint('badge-user', getParts(voice).message);
  });

  test('light theme: an answer, a bubble, their actions', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-addon'), { theme: 'light' });
    const { copy } = getParts(page);
    await copy.hover();
    await checkpoint('light-answer', page.locator('body'));
    await leave(page);
    await openMenu(page);
    await getOption(page, 'Удалить').hover();
    await checkpoint('light-menu', page.locator('body'));

    const user = await openStory(item('files'), { theme: 'light' });
    await setArgs(user, {
      name: 'Артём',
      edited: true,
      editedText: 'изменено',
    });
    await getParts(user).bubble.hover();
    await checkpoint('light-user', user.locator('body'));
  });
});

describe('Message: the actions', () => {
  test('a button: hover with a tooltip, press, focus', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-addon'));
    const { copy, row } = getParts(page);
    await leave(page);
    await page.keyboard.press('Tab');
    expect(await hasFocus(copy)).toBe(true);
    await checkpoint('action-focus', row);
    expect(await getStyle(copy, 'outline-style')).toBe('solid');
    await page.keyboard.press('Tab');
    await checkpoint('action-focus-next', row);
    expect(await getStyle(copy, 'outline-style')).toBe('none');

    const idle = await getStyles(copy, ['background-color', 'color']);
    expect(idle['background-color']).toBe(transparent);
    await copy.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('action-hover', page.locator('body'));
    expect(await getText(tooltip)).toBe('Копировать');
    const [button, label] = await Promise.all([getBox(copy), getBox(tooltip)]);
    expect(label.y + label.height).toBeLessThanOrEqual(button.y);
    const hovered = await getStyles(copy, ['background-color', 'color']);
    expect(hovered['background-color']).not.toBe(transparent);
    expect(hovered.color).not.toBe(idle.color);

    await page.mouse.down();
    await checkpoint('action-pressed', row);
    expect(await getStyle(copy, 'transform')).not.toBe('none');
    await leave(page);
    await page.mouse.up();
    await tooltip.waitFor({ state: 'detached' });
  });

  test('a pressed one keeps its color under the mouse', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-addon'));
    const { row } = getParts(page);
    const like = row.getByRole('button', { name: 'Нравится', exact: true });
    const dislike = row.getByRole('button', { name: 'Не нравится' });
    const active = await getStyle(like, 'color');
    expect(await getStyle(dislike, 'color')).not.toBe(active);
    await like.hover();
    await checkpoint('action-active-hover', row);
    expect(await getStyle(like, 'color')).toBe(active);
    expect(await getBackground(like)).not.toBe(transparent);
  });

  test('copy: a check mark for a second', async ({ openStory }) => {
    const page = await openStory(item('assistant'));
    await handleArg(page, 'onCopy');
    await setArgs(page, { content: '**Привет**' });
    const { copy, row } = getParts(page);
    const icon = await getIcon(copy);
    const release = await holdTimeouts(page, 1000);
    await copy.click();
    await leave(page);
    await checkpoint('action-copied', row);
    expect(await getIcon(copy)).not.toBe(icon);
    expect(await takeCalls(page)).toEqual(['onCopy']);
    await release();
    await expect.poll(() => getIcon(copy)).toBe(icon);
    await checkpoint('action-copied-end', row);
  });

  test('every other button: fork, edit, download, encryption, cache', async ({
    openStory,
  }) => {
    const page = await openStory(item('assistant'));
    await handleArg(page, 'onDownload');
    await handleArg(page, 'onFork', { forkSelected: true });
    await handleArg(page, 'onEdit');
    await setArgs(page, {
      disableDownload: false,
      disableEncryption: false,
      disableFork: false,
      hasCacheTokens: true,
      editOutOfMenu: true,
      disableModal: true,
      cacheTokenTooltipLabel: 'Кеш',
      forkTooltipLabel: 'Форк чата',
    });
    const { row, message, more } = getParts(page);
    await row.getByRole('button', { name: 'Кеш' }).waitFor();
    await leave(page);
    await checkpoint('actions-all', row);
    // Without the menu its items are in the line.
    expect(await more.count()).toBe(0);
    expect(
      await row
        .getByRole('button')
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute('aria-label')),
        ),
    ).toEqual([
      'Копировать',
      'Повторная генерация',
      'Редактировать',
      'Форк чата',
      'Удалить',
      'Пожаловаться',
      'Скачать',
      'Зашифровать',
      'Кеш',
    ]);
    const fork = row.getByRole('button', { name: 'Форк чата' });
    const idle = await getStyle(fork, 'color');
    await row.getByRole('button', { name: 'Скачать' }).click();
    await row.getByRole('button', { name: 'Редактировать' }).click();
    await fork.click();
    expect(await takeCalls(page)).toEqual(['onDownload', 'onEdit', 'onFork']);
    await leave(page);
    await checkpoint('actions-fork-selected', message);
    expect(await getStyle(fork, 'color')).not.toBe(idle);
    expect(await getStyle(message, 'outline-style')).toBe('dashed');
  });

  test('versions: the arrows switch them, the one at an end is disabled', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-overflow'));
    const { row } = getParts(page);
    const versions = row.getByText('/', { exact: true }).locator('xpath=../..');
    const previous = versions.getByRole('button').first();
    const next = versions.getByRole('button').last();
    await handleArg(page, 'onNextVersion', { version: 3 });
    await handleArg(page, 'onPrevVersion', { version: 1 });
    expect(await getText(versions)).toBe('2 / 3');
    await leave(page);
    await checkpoint('versions-idle', versions);
    await next.hover();
    await checkpoint('versions-hover', versions);
    expect(await getStyle(next, 'background-color')).not.toBe(transparent);
    await page.mouse.down();
    await checkpoint('versions-pressed', versions);
    expect(await getStyle(next, 'transform')).not.toBe('none');
    await page.mouse.up();
    await expect.poll(() => getText(versions)).toBe('3 / 3');
    await checkpoint('versions-last', versions);
    expect(await next.isDisabled()).toBe(true);
    expect(await getStyles(next, ['opacity', 'cursor'])).toEqual({
      opacity: '0.4',
      cursor: 'default',
    });
    expect(await getStyle(next, 'background-color')).toBe(transparent);

    await previous.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => getText(versions)).toBe('1 / 3');
    expect(await previous.isDisabled()).toBe(true);
    expect(await takeCalls(page)).toEqual(['onNextVersion', 'onPrevVersion']);
    await page.keyboard.press('Tab');
    await checkpoint('versions-focus', versions);
    expect(await getStyle(next, 'outline-style')).toBe('solid');
  });

  test("a user's message: the line is shown under the mouse and in focus", async ({
    openStory,
  }) => {
    const page = await openStory(item('user'));
    await handleArg(page, 'onEdit');
    await handleArg(page, 'onDelete');
    await setArgs(page, {
      editText: 'Редактировать',
      deleteText: 'Удалить',
      timestamp: '2026-01-01T09:05:00',
      edited: true,
      editedText: 'изменено',
      transaction: '-15 CAPS',
    });
    const { bubble, copy, row, menu, more } = getParts(page);
    const time = page.getByText('09:05');
    const price = page.getByText('-15 CAPS');
    const actions = copy.locator('xpath=../..');
    const getOpacities = async () => {
      await settle(page);
      return Promise.all(
        [actions, time, price].map((part) => getStyle(part, 'opacity')),
      );
    };
    await time.waitFor();
    await leave(page);
    await checkpoint('user-line-hidden', page.locator('body'));
    expect(await getOpacities()).toEqual(['0', '0', '0']);
    // The mark is always there.
    const mark = page.getByText('изменено');
    expect(await getStyle(mark, 'opacity')).toBe('1');
    await bubble.hover();
    await checkpoint('user-line-shown', page.locator('body'));
    expect(await getOpacities()).toEqual(['1', '1', '1']);
    // Lower than under an answer, almost out of the flow.
    expect(parseFloat(await getStyle(row, 'margin-bottom'))).toBeLessThan(0);

    // The menu opens to the left there.
    await openMenu(page);
    await checkpoint('user-menu', page.locator('body'));
    const [button, list] = await Promise.all([getBox(more), getBox(menu)]);
    expect(list.x + list.width).toBeCloseTo(button.x + button.width, 0);
    await getOption(page, 'Удалить').click();
    await menu.waitFor({ state: 'detached' });
    expect(await takeCalls(page)).toEqual(['onDelete']);

    await page.mouse.click(400, 600);
    await leave(page);
    expect(await getOpacities()).toEqual(['0', '0', '0']);
    await page.keyboard.press('Tab');
    expect(await hasFocus(copy)).toBe(true);
    await checkpoint('user-line-focus', page.locator('body'));
    expect(await getOpacities()).toEqual(['1', '1', '1']);
  });

  test("with buttons under it, a user's line has a place of its own", async ({
    openStory,
  }) => {
    const page = await openStory(item('new-design-features'));
    const { row } = getParts(page);
    const button = page.getByRole('button', { name: 'Button' });
    await checkpoint('answer-buttons', page.locator('body'));
    expect((await getBox(button)).y).toBeGreaterThan(
      (await getBox(row)).y + (await getBox(row)).height,
    );

    const user = await openStory(item('buttons'), {
      args: 'variant:user',
    });
    // The text of the story has the address of its picture.
    await setArgs(user, { children: 'Привет бот' });
    await getParts(user).bubble.hover();
    await checkpoint('user-buttons', user.locator('body'));
    const [line, first] = await Promise.all([
      getBox(getParts(user).row),
      getBox(user.getByRole('button', { name: 'Остановить' })),
    ]);
    expect(first.y).toBeGreaterThan(line.y + line.height);
  });
});

describe('Message: the menu', () => {
  test('opens under the mouse and closes after it leaves', async ({
    openStory,
  }) => {
    const page = await openStory(item('assistant'));
    const { more, menu } = getParts(page);
    expect(await more.getAttribute('aria-expanded')).toBe('false');
    await openMenu(page);
    await checkpoint('menu-open', page.locator('body'));
    expect(await more.getAttribute('aria-expanded')).toBe('true');
    expect((await menu.innerText()).split('\n').filter(Boolean)).toEqual([
      'Копировать без форматирования',
      'Копировать в TG',
      'Редактировать',
      'Удалить',
      'Пожаловаться',
    ]);
    const [button, list] = await Promise.all([getBox(more), getBox(menu)]);
    expect(list.x).toBeCloseTo(button.x, 0);
    expect(list.y).toBeGreaterThan(button.y + button.height);
    expect(list.y - button.y - button.height).toBeLessThan(6);

    const option = getOption(page, 'Редактировать');
    expect(await getBackground(option)).toBe(transparent);
    await option.hover();
    await checkpoint('menu-option-hover', page.locator('body'));
    expect(await getBackground(option)).not.toBe(transparent);
    await page.mouse.down();
    await checkpoint('menu-option-pressed', menu);
    expect(await getStyle(option, 'transform')).not.toBe('none');
    await leave(page);
    await page.mouse.up();
    // On the way to the menu the mouse may leave both for a moment.
    await menu.waitFor({ state: 'detached' });
    await checkpoint('menu-closed', page.locator('body'));
    expect(await more.getAttribute('aria-expanded')).toBe('false');
  });

  test('a click closes and opens it, an item acts and closes', async ({
    openStory,
  }) => {
    const page = await openStory(item('assistant'));
    await handleArg(page, 'onEdit');
    await handleArg(page, 'onReport');
    const { more, menu } = getParts(page);
    await openMenu(page);
    // Already open by the mouse.
    await more.click();
    await menu.waitFor({ state: 'detached' });
    await more.click();
    await menu.waitFor();
    await settle(page);
    await getOption(page, 'Редактировать').click();
    await menu.waitFor({ state: 'detached' });
    await openMenu(page);
    await getOption(page, 'Пожаловаться').click();
    await menu.waitFor({ state: 'detached' });
    expect(await takeCalls(page)).toEqual(['onEdit', 'onReport']);
  });

  test('keyboard: Enter opens it, Escape closes and returns the focus', async ({
    openStory,
  }) => {
    const page = await openStory(item('assistant'));
    const { more, menu } = getParts(page);
    await more.focus();
    await page.keyboard.press('Enter');
    await menu.waitFor();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const option = getOption(page, 'Копировать в TG');
    expect(await hasFocus(option)).toBe(true);
    await checkpoint('menu-focus', page.locator('body'));
    expect(await getBackground(option)).not.toBe(transparent);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'detached' });
    expect(await hasFocus(more)).toBe(true);
    // The focus that leaves the menu closes it.
    await page.keyboard.press('Enter');
    await menu.waitFor();
    await page.keyboard.press('Shift+Tab');
    await menu.waitFor({ state: 'detached' });
  });

  const waysToClose: [way: string, close: (page: Page) => Promise<void>][] = [
    [
      'a press outside',
      async (page) => {
        await page.mouse.move(700, 500);
        await page.mouse.down();
      },
    ],
    ['a scroll', (page) => page.mouse.wheel(0, 100)],
  ];
  waysToClose.forEach(([way, close]) => {
    test(`${way} closes it`, async ({ openStory }) => {
      const page = await openStory(item('assistant'));
      await page.evaluate(() => {
        const content = document.createElement('div');
        content.style.height = '2000px';
        document.body.append(content);
      });
      const { more, menu } = getParts(page);
      // Not to be closed by the mouse that leaves it.
      await holdTimeouts(page, 300);
      await openMenu(page);
      await close(page);
      await menu.waitFor({ state: 'detached' });
      await page.mouse.up();
      expect(await more.getAttribute('aria-expanded')).toBe('false');
    });
  });

  test('actions without a place in the line move to it and come back', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-overflow'));
    const { row, more, menu } = getParts(page);
    const getLabels = async () => {
      await settle(page);
      return row
        .locator('button[aria-label]')
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute('aria-label')),
        );
    };
    const all = [
      'Копировать',
      'Повторная генерация',
      'Нравится',
      'Не нравится',
      'Озвучить',
    ];
    expect(await getLabels()).toEqual([...all, 'Действия']);
    await openMenu(page);
    await checkpoint('overflow-menu', page.locator('body'));
    const options = (await menu.innerText()).split('\n').filter(Boolean);
    // The fork has no place, it is the first here, over a line.
    expect(options[0]).toBe('Форк чата');
    expect(options).toHaveLength(6);
    expect(await getStyle(menu.locator('xpath=./span'), 'height')).toBe('1px');
    await leave(page);
    await menu.waitFor({ state: 'detached' });

    await page.setViewportSize({ width: 340, height: 700 });
    const labels = await getLabels();
    expect(labels.length).toBeLessThan(5);
    await leave(page);
    await checkpoint('overflow-narrow', page.locator('body'));
    // No longer than the message.
    const [rowBox, moreBox] = await Promise.all([getBox(row), getBox(more)]);
    expect(rowBox.x + rowBox.width).toBeLessThanOrEqual(340);
    expect(moreBox.x + moreBox.width).toBeLessThanOrEqual(340);

    await page.setViewportSize({ width: 1280, height: 800 });
    expect(await getLabels()).toEqual([...all, 'Действия']);
  });

  // The line under a bubble is as wide as what is in it: the place of the
  // hidden actions has to count, or they never come back.
  test("a user's new actions get a place and come back to it", async ({
    openStory,
  }) => {
    const page = await openStory(item('user'));
    await handleArg(page, 'onEdit');
    await handleArg(page, 'onFork');
    await setArgs(page, {
      disableFork: false,
      editOutOfMenu: true,
      editText: 'Редактировать',
      forkTooltipLabel: 'Форк чата',
    });
    const { row, more } = getParts(page);
    const getCount = async () => {
      await settle(page);
      return row.getByRole('button').count();
    };
    // Copy, edit, fork, more.
    expect(await getCount()).toBe(4);

    await page.setViewportSize({ width: 60, height: 800 });
    await more.waitFor();
    expect(await getCount()).toBeLessThan(4);

    await page.setViewportSize({ width: 1280, height: 800 });
    expect(await getCount()).toBe(4);
  });

  test('flips: above and to the other side at the edges of a chat', async ({
    openStory,
  }) => {
    const page = await openStory('components-message-list--basic');
    await setHeight(page, 500);
    const { more, menu } = getParts(page, 1);
    await getList(page).scroller.hover();
    await page.mouse.wheel(0, -1000);
    await settle(page);
    await more.hover();
    await menu.waitFor();
    await checkpoint('menu-in-list', page.locator('body'));
    expect((await getBox(menu)).y).toBeGreaterThan((await getBox(more)).y);
    await leave(page);
    await menu.waitFor({ state: 'detached' });

    // The last answer, at the bottom of the list.
    const last = getParts(page, 8).more;
    await getList(page).scroller.hover();
    await page.mouse.wheel(0, 1000);
    await settle(page);
    await last.hover();
    await menu.waitFor();
    await checkpoint('menu-in-list-above', page.locator('body'));
    const [button, list] = await Promise.all([getBox(last), getBox(menu)]);
    expect(list.y + list.height).toBeLessThan(button.y);
  });
});

describe('Message: a touch screen', () => {
  test('a user: the actions are always shown, a tap has no tooltip', async ({
    openStory,
  }) => {
    const page = await openStory(item('user'), touchPhone);
    await setArgs(page, {
      timestamp: '2026-01-01T09:05:00',
      copyTooltipLabel: 'Копировать',
    });
    await page.getByText('09:05').waitFor();
    const { copy, row } = getParts(page);
    await checkpoint('touch-user', page.locator('body'));
    expect(await getStyle(copy.locator('xpath=../..'), 'opacity')).toBe('1');
    expect(await getStyle(page.getByText('09:05'), 'opacity')).toBe('1');
    expect(parseFloat(await getStyle(row, 'margin-bottom'))).toBe(0);
    const release = await holdTimeouts(page, 1000);
    await copy.tap();
    await checkpoint('touch-user-copied', page.locator('body'));
    expect(await page.getByRole('tooltip').count()).toBe(0);
    await release();
  });

  test('the menu is a sheet at the bottom of the screen', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-overflow'), touchPhone);
    await handleArg(page, 'onEdit');
    const { more, copy } = getParts(page);
    await checkpoint('touch-answer', page.locator('body'));
    // Larger than with a mouse.
    expect((await getBox(copy)).height).toBeGreaterThan(30);
    await more.tap();
    const sheet = page.getByRole('dialog', { name: 'Действия' });
    const backdrop = sheet.locator('xpath=preceding-sibling::*[1]');
    await sheet.waitFor();
    await checkpoint('sheet-open', page.locator('body'));
    const box = await getBox(sheet);
    expect(box.x).toBe(0);
    expect(box.width).toBe(phone.width);
    expect(box.y + box.height).toBeCloseTo(phone.height, 0);
    expect(await getStyle(backdrop, 'opacity')).toBe('1');
    expect(await getBox(backdrop)).toEqual({ x: 0, y: 0, ...phone });
    expect((await getBox(getOption(page, 'Удалить'))).height).toBeGreaterThan(
      35,
    );

    // A tap on the title does nothing, one on the backdrop closes.
    await sheet.getByRole('heading', { name: 'Действия' }).tap();
    await settle(page);
    expect(await sheet.isVisible()).toBe(true);
    await page.touchscreen.tap(180, 60);
    await sheet.waitFor({ state: 'detached' });
    await checkpoint('sheet-closed', page.locator('body'));

    await more.tap();
    await sheet.waitFor();
    await settle(page);
    await getOption(page, 'Редактировать').tap();
    await sheet.waitFor({ state: 'detached' });
    expect(await takeCalls(page)).toEqual(['onEdit']);
  });

  test('reduced motion: the sheet and the actions appear at once', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-overflow'), touchPhone);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await getParts(page).more.tap();
    const sheet = page.getByRole('dialog');
    await sheet.waitFor();
    await checkpoint('sheet-reduced-motion', page.locator('body'));
    await page.touchscreen.tap(180, 60);
    await sheet.waitFor({ state: 'detached' });

    const user = await openStory(item('user'));
    await user.emulateMedia({ reducedMotion: 'reduce' });
    const { copy, bubble } = getParts(user);
    const actions = copy.locator('xpath=../..');
    expect(await getStyle(actions, 'transition-duration')).toBe('0s');
    await bubble.hover();
    expect(await getStyle(actions, 'opacity')).toBe('1');
  });

  test('light theme, a short screen: the sheet scrolls inside', async ({
    openStory,
  }) => {
    const page = await openStory(item('actions-overflow'), {
      width: 375,
      height: 300,
      touch: true,
      theme: 'light',
    });
    await getParts(page).more.tap();
    const sheet = page.getByRole('dialog');
    await sheet.waitFor();
    await checkpoint('sheet-light', page.locator('body'));
    expect((await getBox(sheet)).height).toBeLessThanOrEqual(300 * 0.85 + 1);
    const last = getOption(page, 'Пожаловаться');
    await last.scrollIntoViewIfNeeded();
    await checkpoint('sheet-light-scrolled', page.locator('body'));
    expect(await sheet.evaluate(({ scrollTop }) => scrollTop)).toBeGreaterThan(
      0,
    );
  });
});

describe('Message: buttons under the text', () => {
  const getButtons = (page: Page) => {
    const first = page.getByRole('button', { name: 'Остановить' });
    return {
      first,
      last: page.getByRole('button', { name: 'Upscale (Creative)' }),
      list: first.locator('xpath=../../../..'),
    };
  };

  test('rows on a desktop, hover', async ({ openStory }) => {
    const page = await openStory(item('buttons'));
    const { first, last, list } = getButtons(page);
    await leave(page);
    await checkpoint('buttons-idle', list);
    expect((await getBox(last)).y).toBeGreaterThan((await getBox(first)).y);
    expect((await getBox(list)).width).toBeLessThanOrEqual(512);
    await first.hover();
    await checkpoint('buttons-hover', list);
    // Under the text of the answer, not under its avatar.
    const { content } = getParts(page);
    expect((await getBox(first)).x).toBeCloseTo((await getBox(content)).x, 0);
  });

  test('a touch screen: one row that scrolls, shadows at its ends', async ({
    openStory,
  }) => {
    const page = await openStory(item('buttons'), touchPhone);
    const { first, last, list } = getButtons(page);
    await first.scrollIntoViewIfNeeded();
    await checkpoint('buttons-phone', page.locator('body'));
    const [start, end] = await Promise.all([getBox(first), getBox(last)]);
    expect(end.y).toBe(start.y);
    expect(end.x).toBeGreaterThan(phone.width);
    const scroller = first.locator('xpath=../..');
    const scroll = (left: number) =>
      scroller.evaluate((node, value) => {
        node.scrollLeft = value;
      }, left);
    await scroll(100);
    await checkpoint('buttons-phone-scrolled', page.locator('body'));
    expect((await getBox(first)).x).toBeCloseTo(start.x - 100, 0);
    await scroll(5000);
    await checkpoint('buttons-phone-end', page.locator('body'));
    const listBox = await getBox(list);
    expect(getCenter(await getBox(last)).x).toBeLessThan(
      listBox.x + listBox.width,
    );
  });
});

describe('Messages: the list', () => {
  const getScroll = (page: Page) =>
    getList(page).scroller.evaluate(
      ({ scrollTop, scrollHeight, clientHeight }) => ({
        top: Math.round(scrollTop),
        toBottom: Math.round(scrollHeight - clientHeight - scrollTop),
      }),
    );
  /** Adds messages: the ones of the item stories, with the args they have. */
  const addMessages = (page: Page, stories: string[]) =>
    page.evaluate(async (ids) => {
      const { storyStoreValue } = window.__STORYBOOK_PREVIEW__;
      const storyId = new URLSearchParams(window.location.search).get('id')!;
      const { children } = storyStoreValue.args.get(storyId) as {
        children: { type: unknown; props: { children: object[] } };
      };
      const added = await Promise.all(
        ids.map(async (id, index) => {
          const { component, initialArgs } = await storyStoreValue.loadStory({
            storyId: id,
          });
          return {
            ...children.props.children[0],
            key: `added-${index}`,
            type: component,
            props: initialArgs,
          };
        }),
      );
      window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
        storyId,
        updatedArgs: {
          children: {
            ...children,
            props: { children: [...children.props.children, ...added] },
          },
        },
      });
    }, stories.map(item));

  test('desktop, tablet and phone', async ({ openStory }) => {
    const page = await openStory('components-message-list--basic');
    await setHeight(page, 700);
    const { list, scroller } = getList(page);
    const paddings: string[] = [];
    for (const width of [1600, 1280, 900, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await leave(page);
      await checkpoint(`list-${width}`, list);
      paddings.push(
        Object.values(
          await getStyles(scroller, ['padding-left', 'padding-top']),
        ).join(' '),
      );
    }
    expect(new Set(paddings).size).toBeGreaterThanOrEqual(3);
    // The messages are in the middle, not wider than 1260 px.
    await page.setViewportSize({ width: 1900, height: 800 });
    await settle(page);
    const container = scroller.locator('xpath=./div').first();
    const box = await getBox(container);
    expect(box.width).toBeLessThanOrEqual(1260);
    expect(getCenter(box).x).toBeCloseTo(
      getCenter(await getBox(scroller)).x,
      -1,
    );
    await setArgs(page, { fullWidth: true });
    await checkpoint('list-full-width', list);
    expect((await getBox(container)).width).toBeGreaterThan(1300);
  });

  test('skeletons', async ({ openStory }) => {
    const page = await openStory('components-message-list--skeleton');
    await checkpoint('list-skeleton', page.locator('body'));
    expect(await page.getByRole('button').count()).toBe(0);
  });

  test('the wheel scrolls it, the button returns to the bottom', async ({
    openStory,
  }) => {
    const page = await openStory('components-message-list--basic', {
      args: 'scrollButton:!true',
    });
    await setHeight(page, 400);
    const { list, toBottom } = getList(page);
    expect(await getScroll(page)).toMatchObject({ toBottom: 0 });
    expect(await toBottom.isVisible()).toBe(false);
    await checkpoint('list-bottom', list);

    await list.hover();
    await page.mouse.wheel(0, -150);
    await settle(page);
    expect(await getScroll(page)).toMatchObject({ toBottom: 150 });
    await leave(page);
    await checkpoint('list-scrolled', list);
    expect(await toBottom.isVisible()).toBe(true);
    expect(await getStyle(toBottom, 'opacity')).toBe('1');
    const [listBox, buttonBox] = await Promise.all([
      getBox(list),
      getBox(toBottom),
    ]);
    expect(getCenter(buttonBox).x).toBeCloseTo(getCenter(listBox).x, 0);

    const idle = await getBackground(toBottom);
    await toBottom.hover();
    await checkpoint('list-button-hover', list);
    expect(await getBackground(toBottom)).not.toBe(idle);
    await toBottom.click();
    await expect.poll(async () => (await getScroll(page)).toBottom).toBe(0);
    await leave(page);
    await checkpoint('list-button-gone', list);
    expect(await toBottom.isVisible()).toBe(false);
  });

  test('reduced motion: the button only fades', async ({ openStory }) => {
    const page = await openStory('components-message-list--basic', {
      args: 'scrollButton:!true',
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await setHeight(page, 400);
    const { list, toBottom } = getList(page);
    const hidden = await getStyle(toBottom, 'transform');
    await list.hover();
    await page.mouse.wheel(0, -150);
    await leave(page);
    await checkpoint('list-reduced-motion', list);
    expect(await toBottom.isVisible()).toBe(true);
    expect(await getStyle(toBottom, 'transform')).toBe(hidden);
  });

  test('stays at the bottom while an answer grows, unless scrolled up', async ({
    openStory,
  }) => {
    const page = await openStory('components-message-list--basic', {
      args: 'scrollButton:!true',
    });
    await setHeight(page, 400);
    const { scroller, toBottom } = getList(page);
    const getHeight = () =>
      scroller.evaluate(({ scrollHeight }) => scrollHeight);
    await addMessages(page, ['updated-content']);
    // A paragraph a second.
    const answer = scroller.locator('[data-message-content]').last();
    const waitForParagraph = (index: number) =>
      answer.getByText(String(index), { exact: true }).waitFor();
    await waitForParagraph(0);
    const height = await getHeight();
    await waitForParagraph(2);
    expect(await getHeight()).toBeGreaterThan(height + 30);
    await expect.poll(async () => (await getScroll(page)).toBottom).toBe(0);
    expect(await toBottom.isVisible()).toBe(false);

    await scroller.hover();
    await page.mouse.wheel(0, -120);
    await expect
      .poll(async () => (await getScroll(page)).toBottom)
      .toBeGreaterThanOrEqual(120);
    const { top } = await getScroll(page);
    const { length } = await answer.innerText();
    await expect
      .poll(async () => (await answer.innerText()).length)
      .toBeGreaterThan(length + 1);
    expect((await getScroll(page)).top).toBe(top);
    expect(await toBottom.isVisible()).toBe(true);
    // Back at the bottom it follows the answer again.
    await toBottom.click();
    await expect.poll(async () => (await getScroll(page)).toBottom).toBe(0);
    const last = (await answer.innerText()).length;
    await expect
      .poll(async () => (await answer.innerText()).length)
      .toBeGreaterThan(last + 1);
    await expect.poll(async () => (await getScroll(page)).toBottom).toBe(0);
  });

  test('messages of every kind in one list', async ({ openStory }) => {
    const page = await openStory('components-message-list--basic', {
      height: 1300,
    });
    await addMessages(page, ['multiline-code', 'files', 'wide-table']);
    await setHeight(page, 1250);
    await leave(page);
    await checkpoint('list-mixed', page.locator('body'));
    expect((await getScroll(page)).toBottom).toBe(0);
  });
});

test('ActionMessage: a badge in the middle', async ({ openStory }) => {
  const page = await openStory('components-message-action--basic');
  await checkpoint('action-message', page.locator('body'));
  const box = await getBox(page.getByText('Message Action'));
  expect(getCenter(box).x).toBeCloseTo(640, 0);
});
