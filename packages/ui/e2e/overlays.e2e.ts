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

const expectCoversViewport = async (locator: Locator) =>
  expect(await getBox(locator)).toEqual({
    x: 0,
    y: 0,
    ...locator.page().viewportSize()!,
  });

const expectCentered = async (locator: Locator) => {
  const center = getCenter(await getBox(locator));
  const { width, height } = locator.page().viewportSize()!;
  expect(center.x).toBeCloseTo(width / 2, 0);
  expect(center.y).toBeCloseTo(height / 2, 0);
};

/** The overflow of the page: `hidden` while an overlay locks the scroll. */
const getPageOverflow = (page: Page) =>
  getStyle(page.locator('body'), 'overflow-y');

describe('Backdrop', () => {
  test('toggle: opens over the page, a click outside closes it', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-backdrop--toggle');
    const card = page.getByText('Нажмите вне карточки, чтобы закрыть');
    const backdrop = card.locator('xpath=../..');
    expect(await card.count()).toBe(0);
    expect(await getPageOverflow(page)).toBe('visible');
    await checkpoint('backdrop-closed', page.locator('body'));

    await page.getByRole('button', { name: 'Открыть' }).click();
    await card.waitFor();
    await leave(page);
    await checkpoint('backdrop-open', backdrop);
    await expectCoversViewport(backdrop);
    await expectCentered(card.locator('..'));
    const styles = await getStyles(backdrop, [
      'opacity',
      'position',
      'backdrop-filter',
      'cursor',
    ]);
    expect(styles).toMatchObject({
      opacity: '1',
      position: 'fixed',
      cursor: 'pointer',
    });
    expect(styles['backdrop-filter']).toMatch(/^blur\(/);
    expect(await getPageOverflow(page)).toBe('hidden');

    // A click on the card isn't one on the backdrop.
    await card.click();
    await settle(page);
    expect(await card.isVisible()).toBe(true);

    await page.mouse.click(5, 5);
    await card.waitFor({ state: 'detached' });
    expect(await getPageOverflow(page)).toBe('visible');
  });

  test('basic: opens and closes with the opacity', async ({ openStory }) => {
    const page = await openStory('ui-components-backdrop--basic', {
      args: 'open:!false',
    });
    const opacities = await page.evaluate(
      () =>
        new Promise<number[]>((resolve) => {
          const samples: number[] = [];
          const root = document.querySelector('#storybook-root')!;
          const sample = () => {
            const backdrop = [...root.querySelectorAll('div')].find(
              (node) => getComputedStyle(node).position === 'fixed',
            );
            if (backdrop) {
              samples.push(Number(getComputedStyle(backdrop).opacity));
            }
            if (samples[samples.length - 1] === 1) {
              resolve(samples);
            } else {
              requestAnimationFrame(sample);
            }
          };
          sample();
          window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
            storyId: 'ui-components-backdrop--basic',
            updatedArgs: { open: true },
          });
        }),
    );
    expect(opacities.some((opacity) => opacity > 0 && opacity < 1)).toBe(true);
    expect([...opacities].sort((a, b) => a - b)).toEqual(opacities);
    await checkpoint('backdrop-basic-open', page.locator('body'));
  });

  test('touch screen: no blur', async ({ openStory }) => {
    const page = await openStory('ui-components-backdrop--toggle', {
      width: 375,
      touch: true,
    });
    await page.getByRole('button', { name: 'Открыть' }).tap();
    const backdrop = page
      .getByText('Нажмите вне карточки, чтобы закрыть')
      .locator('xpath=../..');
    await backdrop.waitFor();
    await checkpoint('backdrop-touch', backdrop);
    expect(await getStyle(backdrop, 'backdrop-filter')).toBe('none');
  });
});

describe('Modal', () => {
  const getParts = (page: Page) => {
    const dialog = page.getByRole('dialog');
    return {
      dialog,
      backdrop: dialog.locator('xpath=preceding-sibling::*[1]'),
      // The first button of the dialog, it has no name in the stories.
      close: dialog.getByRole('button').first(),
    };
  };
  /** Opens the story closed and then opens the modal, as an app does. */
  const openModal = async (page: Page) => {
    await handleArg(page, 'onClose', { open: false });
    await setArgs(page, { open: true });
    await getParts(page).dialog.waitFor();
    await settle(page);
    await takeCalls(page);
  };
  const closed = { args: 'open:!false' };

  test('opens centered over the page', async ({ openStory }) => {
    const page = await openStory('ui-components-modal--auth', closed);
    const { dialog, backdrop } = getParts(page);
    expect(await dialog.count()).toBe(0);

    await openModal(page);
    await checkpoint('modal-auth', dialog.locator('..'));
    await expectCoversViewport(backdrop);
    await expectCentered(dialog);
    expect(await getStyles(dialog, ['opacity', 'transform'])).toEqual({
      opacity: '1',
      transform: 'matrix(1, 0, 0, 1, 0, 0)',
    });
    expect(await hasFocus(dialog)).toBe(true);
    expect(await getPageOverflow(page)).toBe('hidden');
    // Above the backdrop: its middle is the dialog or a part of it.
    expect(
      await dialog.evaluate((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return node.contains(
          document.elementFromPoint(x + width / 2, y + height / 2),
        );
      }),
    ).toBe(true);
  });

  const waysToClose: [way: string, close: (page: Page) => Promise<void>][] = [
    ['the close button', (page) => getParts(page).close.click()],
    ['a click on the backdrop', (page) => page.mouse.click(20, 20)],
    ['Escape', (page) => page.keyboard.press('Escape')],
  ];
  waysToClose.forEach(([way, close]) => {
    test(`${way} closes it`, async ({ openStory }) => {
      const page = await openStory('ui-components-modal--auth', closed);
      const { dialog, backdrop } = getParts(page);
      await openModal(page);

      await close(page);
      await dialog.waitFor({ state: 'detached' });
      expect(await takeCalls(page)).toEqual(['onClose']);
      expect(await backdrop.count()).toBe(0);
      expect(await getPageOverflow(page)).toBe('visible');
      // Again.
      await openModal(page);
      expect(await getStyle(dialog, 'opacity')).toBe('1');
    });
  });

  test('a click inside does not close it, the close button has a hover look', async ({
    openStory,
  }) => {
    const page = await openStory(
      'ui-components-modal--delete-bookmark',
      closed,
    );
    const { dialog, close } = getParts(page);
    await openModal(page);
    await page.getByText('Удалить закладку', { exact: true }).click();
    expect(await takeCalls(page)).toEqual([]);

    const icon = close.locator('path').first();
    const idle = await getStyle(icon, 'fill');
    await checkpoint('modal-delete-bookmark', dialog);
    await close.hover();
    await checkpoint('modal-close-hover', dialog);
    expect(await getStyle(icon, 'fill')).not.toBe(idle);

    await page.getByRole('button', { name: 'Отмена' }).hover();
    await checkpoint('modal-button-hover', dialog);
  });

  test('keyboard: the focus stays inside', async ({ openStory }) => {
    const page = await openStory('ui-components-modal--auth', closed);
    const { dialog, close } = getParts(page);
    await openModal(page);
    await page.keyboard.press('Tab');
    expect(await hasFocus(close)).toBe(true);
    await checkpoint('modal-close-focus', dialog);

    await page.keyboard.press('Tab');
    const email = page.getByRole('textbox', { name: 'E-Mail' });
    expect(await hasFocus(email)).toBe(true);
    await page.keyboard.type('me@example.com');
    expect(await email.inputValue()).toBe('me@example.com');
    await checkpoint('modal-field-focus', dialog);

    // Around the end of the dialog and back.
    const last = page.getByRole('link', { name: 'Регистрация' });
    await last.focus();
    await page.keyboard.press('Tab');
    expect(await hasFocus(close)).toBe(true);
    await page.keyboard.press('Shift+Tab');
    expect(await hasFocus(last)).toBe(true);
  });

  test('scroll modal: a long window scrolls in the layer', async ({
    openStory,
  }) => {
    const page = await openStory(
      'ui-components-modal--create-referral-with-scroll-modal',
    );
    const { dialog, backdrop } = getParts(page);
    const layer = dialog.locator('..');
    const { height } = page.viewportSize()!;
    await checkpoint('modal-scroll-top', layer);
    const top = await getBox(dialog);
    expect(top.height).toBeGreaterThan(height);
    // Aligned to the top, below a padding.
    expect(top.y).toBeGreaterThan(0);
    expect(top.y).toBeLessThanOrEqual(16);
    await expectCoversViewport(backdrop);

    await page.mouse.move(640, 400);
    await page.mouse.wheel(0, 300);
    await expect.poll(async () => (await getBox(dialog)).y).toBeLessThan(top.y);
    await settle(page);
    expect((await getBox(dialog)).y).toBeCloseTo(top.y - 300, 0);
    // The window moves, the page under it doesn't.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await checkpoint('modal-scroll-middle', layer);

    await page.mouse.wheel(0, 5000);
    await settle(page);
    const bottom = await getBox(dialog);
    expect(bottom.y + bottom.height).toBeLessThanOrEqual(height);
    expect(bottom.y + bottom.height).toBeGreaterThan(height - 20);
    await checkpoint('modal-scroll-bottom', layer);
  });

  test('scrollbar: the body of a tall window scrolls', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-modal--create-referral', {
      height: 500,
    });
    const { dialog } = getParts(page);
    const title = page.getByText('Новая партнёрская программа');
    const first = page.getByText('Валюта:').first();
    const last = page.getByText('Подарочное кол-во токенов:').last();
    await expectCentered(dialog);
    await checkpoint('modal-scrollbar-top', dialog);
    const [titleTop, firstTop] = await Promise.all([
      getBox(title),
      getBox(first),
    ]);

    await first.hover();
    await page.mouse.wheel(0, 5000);
    await settle(page);
    // The content moves, the title stays.
    expect((await getBox(title)).y).toBe(titleTop.y);
    expect((await getBox(first)).y).toBeLessThan(firstTop.y);
    const [lastBox, dialogBox] = await Promise.all([
      getBox(last),
      getBox(dialog),
    ]);
    expect(lastBox.y + lastBox.height).toBeLessThan(
      dialogBox.y + dialogBox.height,
    );
    await checkpoint('modal-scrollbar-bottom', dialog);
  });

  test('radios in a modal: a click selects one', async ({ openStory }) => {
    const page = await openStory('ui-components-modal--create-referral');
    const { dialog } = getParts(page);
    const radios = page.getByRole('radio');
    expect(await radios.count()).toBe(3);
    await page.getByText('Процент вознаграждения:').nth(1).click();
    expect(await radios.nth(1).isChecked()).toBe(true);
    await leave(page);
    await checkpoint('modal-radio-checked', dialog);
  });
});

describe('a menu in a modal', () => {
  test('opens over the window, Escape closes only the menu', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menu--inside-modal');
    const dialog = page.getByRole('dialog', { name: 'Модальное окно' });
    const item = page.getByRole('button', { name: 'Пункт 2' });
    expect(await item.count()).toBe(0);

    await page.getByRole('button', { name: 'Меню в модалке' }).click();
    await item.waitFor();
    // `hover` fails for an element under another one.
    await item.hover();
    await checkpoint('modal-menu-open', page.locator('body'));

    await page.keyboard.press('Escape');
    await item.waitFor({ state: 'detached' });
    await settle(page);
    expect(await dialog.isVisible()).toBe(true);
  });
});

describe('ModalWindow', () => {
  // Without the arg Storybook shows an error in these stories: they call the
  // implicit action `onHeightChange` while rendering.
  const args = 'onHeightChange:!undefined';

  ['auth', 'auth-telegram', 'update-bookmark', 'create-referral'].forEach(
    (story) => {
      test(`${story}: closed by the close button and Escape`, async ({
        openStory,
      }) => {
        const page = await openStory(`ui-components-modalwindow--${story}`, {
          args,
        });
        const dialog = page.getByRole('dialog');
        await handleArg(page, 'onClose', { open: false });
        await settle(page);
        expect(await dialog.isVisible()).toBe(true);
        await checkpoint(`modal-window-${story}`, dialog);

        await dialog.getByRole('button').first().click();
        await dialog.waitFor({ state: 'detached' });
        await setArgs(page, { open: true });
        await dialog.waitFor();
        await settle(page);
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'detached' });
        expect(await takeCalls(page)).toEqual(['onClose', 'onClose']);
      });
    },
  );
});

describe('Drawer', () => {
  const getParts = (page: Page) => {
    const panel = page.getByRole('dialog');
    return {
      panel,
      overlay: panel.locator('xpath=preceding-sibling::*[1]'),
      close: panel.getByRole('button'),
    };
  };

  test('open: a panel at the right over the page', async ({ openStory }) => {
    const page = await openStory('ui-components-drawer--basic');
    const { panel, overlay, close } = getParts(page);
    await setArgs(page, { title: 'Title' });
    await checkpoint('drawer-open', page.locator('body'));
    await checkpoint('drawer-panel', panel);
    const { width, height } = page.viewportSize()!;
    const box = await getBox(panel);
    expect(box.x + box.width).toBeCloseTo(width, 0);
    expect(box.x).toBeGreaterThan(width / 2);
    expect(box.y).toBe(0);
    expect(box.height).toBeGreaterThanOrEqual(height);
    await expectCoversViewport(overlay);
    expect(await getStyle(overlay, 'opacity')).toBe('1');
    expect(await panel.getByText('Title').isVisible()).toBe(true);

    const icon = close.locator('path').first();
    const idle = await getStyle(icon, 'fill');
    await close.hover();
    await checkpoint('drawer-close-hover', panel);
    expect(await getStyle(icon, 'fill')).not.toBe(idle);
  });

  const waysToClose: [way: string, close: (page: Page) => Promise<void>][] = [
    ['the close button', (page) => getParts(page).close.click()],
    ['a click on the overlay', (page) => page.mouse.click(100, 400)],
    ['Escape', (page) => page.keyboard.press('Escape')],
  ];
  waysToClose.forEach(([way, close]) => {
    test(`${way} slides it out`, async ({ openStory }) => {
      const page = await openStory('ui-components-drawer--basic');
      const { panel, overlay } = getParts(page);
      await handleArg(page, 'onClose', { open: false });
      await settle(page);
      const openBox = await getBox(panel);

      await close(page);
      await panel.waitFor({ state: 'detached' });
      expect(await overlay.count()).toBe(0);
      expect(await takeCalls(page)).toEqual(['onClose']);

      // Opened again, it slides back to the same place.
      await setArgs(page, { open: true });
      await panel.waitFor();
      await settle(page);
      expect(await getBox(panel)).toEqual(openBox);
    });
  });
});
