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
  type OpenStory,
} from './harness';

const phone = { width: 375, height: 800 };

const getRoot = (page: Page) => page.locator('#storybook-root > *').first();

/** The drawing of an icon, to tell the one of a copied value. */
const getIcon = (locator: Locator) =>
  locator.locator('svg').first().innerHTML();

describe('DeveloperKey', () => {
  const getParts = (page: Page) => {
    const root = getRoot(page);
    const value = root.locator('div[tabindex="0"]');
    return { root, value, remove: root.getByRole('button') };
  };

  test('a click copies the key until the focus leaves', async ({
    openStory,
  }) => {
    const page = await openStory('components-developerkey-item--basic');
    const { root, value } = getParts(page);
    const text = value.locator('span');
    const idle = await getStyle(value, 'border-top-color');
    const copy = await getIcon(value);
    await checkpoint('key-idle', root);
    // Cut to one line, not selectable.
    expect(
      await text.evaluate(
        ({ scrollWidth, clientWidth }) => scrollWidth > clientWidth,
      ),
    ).toBe(true);
    expect(await getStyles(text, ['text-overflow', 'user-select'])).toEqual({
      'text-overflow': 'ellipsis',
      'user-select': 'none',
    });

    await value.hover();
    await checkpoint('key-hover', root);
    expect(await getStyle(value, 'border-top-color')).not.toBe(idle);
    await value.click();
    await leave(page);
    await checkpoint('key-copied', root);
    expect(await hasFocus(value)).toBe(true);
    expect(await getStyle(value, 'border-top-color')).not.toBe(idle);
    expect(await getStyle(value, 'cursor')).toBe('default');
    expect(await getIcon(value)).not.toBe(copy);

    await page.mouse.click(640, 600);
    await settle(page);
    expect(await getStyle(value, 'border-top-color')).toBe(idle);
    expect(await getStyle(value, 'cursor')).toBe('pointer');
    expect(await getIcon(value)).toBe(copy);
  });

  test('the delete button: hover, press, a call', async ({ openStory }) => {
    const page = await openStory('components-developerkey-item--basic');
    const { root, remove } = getParts(page);
    await handleArg(page, 'onDelete');
    expect(await getStyle(remove, 'filter')).toBe('none');
    await remove.hover();
    await checkpoint('key-delete-hover', root);
    expect(await getStyles(remove, ['filter', 'cursor'])).toEqual({
      filter: 'brightness(1.2)',
      cursor: 'pointer',
    });
    await page.mouse.down();
    await checkpoint('key-delete-pressed', root);
    expect(await getStyle(remove, 'opacity')).toBe('0.6');
    expect(await getStyle(remove, 'transform')).not.toBe('none');
    await page.mouse.up();
    expect(await takeCalls(page)).toEqual(['onDelete']);
  });

  test('skeleton: nothing to copy or to delete', async ({ openStory }) => {
    const page = await openStory('components-developerkey-item--skeleton');
    const { root, value, remove } = getParts(page);
    await handleArg(page, 'onDelete');
    const idle = await getStyle(value, 'border-top-color');
    const copy = await getIcon(value);
    await value.hover();
    await checkpoint('key-skeleton-hover', root);
    expect(await getStyle(value, 'border-top-color')).toBe(idle);
    expect(await getStyle(value, 'cursor')).toBe('progress');
    await value.click();
    await settle(page);
    expect(await getIcon(value)).toBe(copy);
    await remove.hover();
    await settle(page);
    expect(await getStyles(remove, ['filter', 'cursor'])).toEqual({
      filter: 'none',
      cursor: 'progress',
    });
    await remove.click();
    expect(await takeCalls(page)).toEqual([]);
  });

  test('list: one key is copied at a time, a phone layout', async ({
    openStory,
  }) => {
    const page = await openStory('components-developerkey-list--basic');
    const root = getRoot(page);
    const keys = root.locator('div[tabindex="0"]');
    expect(await keys.count()).toBe(4);
    const copy = await getIcon(keys.nth(0));
    await keys.nth(1).click();
    await keys.nth(2).click();
    await leave(page);
    await checkpoint('keys-copied', root);
    expect(await Promise.all((await keys.all()).map(getIcon))).toEqual([
      copy,
      copy,
      expect.not.stringMatching(copy),
      copy,
    ]);
    await page.getByRole('button', { name: 'Добавить ключ' }).hover();
    await checkpoint('keys-button-hover', root);
    await leave(page);
    await page.setViewportSize(phone);
    await checkpoint('keys-phone', root);
    expect((await getBox(keys.first())).width).toBeLessThan(phone.width);
  });
});

describe('Prompt', () => {
  test('a click copies it until the focus leaves', async ({ openStory }) => {
    const page = await openStory('components-prompt-card--basic');
    const card = getRoot(page);
    const copy = await getIcon(card);
    await leave(page);
    expect(await getStyle(card, 'box-shadow')).toBe('none');
    await checkpoint('prompt-idle', card);
    await card.hover();
    await checkpoint('prompt-hover', card);
    const outline = await getStyle(card, 'box-shadow');
    expect(outline).toContain('inset');

    await card.click();
    await leave(page);
    await checkpoint('prompt-copied', card);
    expect(await getStyle(card, 'box-shadow')).toBe(outline);
    expect(await getStyle(card, 'cursor')).toBe('default');
    expect(await getIcon(card)).not.toBe(copy);
    await page.mouse.click(640, 600);
    await settle(page);
    expect(await getIcon(card)).toBe(copy);
    expect(await getStyle(card, 'box-shadow')).toBe('none');
  });

  test('keyboard: the focus has the same outline', async ({ openStory }) => {
    const page = await openStory('components-prompt-card--basic');
    const card = getRoot(page);
    await page.keyboard.press('Tab');
    expect(await hasFocus(card)).toBe(true);
    await checkpoint('prompt-focus', card);
    expect(await getStyle(card, 'box-shadow')).toContain('inset');
  });

  test('list: the padding of each width', async ({ openStory }) => {
    const page = await openStory('components-prompt-list--basic');
    const card = page.locator('div[tabindex="0"]').nth(1);
    await card.hover();
    const paddings: number[] = [];
    for (const width of [1280, 900, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await checkpoint(`prompts-${width}`, page.locator('body'));
      paddings.push(parseFloat(await getStyle(card, 'padding-top')));
    }
    expect(new Set(paddings).size).toBe(3);
  });
});

describe('DescriptionCard', () => {
  /** Where the light is: the center of the gradient, in the card. */
  const getLight = async (card: Locator) => {
    const layers = [
      card.locator('xpath=./div'),
      card.locator('xpath=./div/div'),
    ];
    return Promise.all(
      layers.map(
        async (layer) =>
          (await getStyle(layer, 'background-image')).match(
            /at ([\d.]+px [\d.]+px)/,
          )?.[1],
      ),
    );
  };

  (['products', 'collaborate'] as const).forEach((story) => {
    test(`${story}: the light follows the mouse`, async ({ openStory }) => {
      const page = await openStory(`components-description-card--${story}`);
      const card = getRoot(page);
      await leave(page);
      await checkpoint(`description-${story}-idle`, card);
      expect(await getLight(card)).toEqual(['0px 0px', '0px 0px']);

      const { x, y } = await getBox(card);
      await page.mouse.move(x + 300, y + 100);
      await checkpoint(`description-${story}-light`, card);
      expect(await getLight(card)).toEqual(['300px 100px', '300px 100px']);
      await page.mouse.move(x + 50, y + 300, { steps: 5 });
      await checkpoint(`description-${story}-light-moved`, card);
      expect(await getLight(card)).toEqual(['50px 300px', '50px 300px']);

      await page.getByRole('button').first().hover();
      await checkpoint(`description-${story}-button-hover`, card);
      expect(await getLight(card)).not.toContain('0px 0px');

      await leave(page);
      await settle(page);
      expect(await getLight(card)).toEqual(['0px 0px', '0px 0px']);
    });

    test(`${story}: a live resize`, async ({ openStory }) => {
      const page = await openStory(`components-description-card--${story}`);
      const card = getRoot(page);
      const paddings: string[] = [];
      for (const width of [1700, 1280, 900, 375]) {
        await page.setViewportSize({ width, height: 800 });
        await checkpoint(`description-${story}-${width}`, card);
        paddings.push(
          await getStyle(card.locator('xpath=./div/div/div'), 'padding-left'),
        );
      }
      expect(new Set(paddings).size).toBeGreaterThanOrEqual(3);
    });
  });

  test('tertiary: no light', async ({ openStory }) => {
    const page = await openStory('components-description-card--products');
    await setArgs(page, { variant: 'tertiary' });
    const card = getRoot(page);
    await leave(page);
    await checkpoint('description-tertiary', card);
    const idle = await getStyle(
      card.locator('xpath=./div'),
      'background-image',
    );
    await card.hover();
    await settle(page);
    expect(
      await getStyle(card.locator('xpath=./div'), 'background-image'),
    ).toBe(idle);
  });

  test('grid: only the card under the mouse is lit, columns', async ({
    openStory,
  }) => {
    const page = await openStory('components-description-grid--basic');
    const grid = getRoot(page);
    const cards = grid.locator('xpath=./div');
    expect(await cards.count()).toBe(6);
    const getColumns = async () =>
      new Set(
        await cards.evaluateAll((nodes) =>
          nodes.map((node) => Math.round(node.getBoundingClientRect().x)),
        ),
      ).size;
    expect(await getColumns()).toBe(2);
    await cards.nth(3).hover();
    await checkpoint('descriptions-light', grid);
    expect(await getLight(cards.nth(3))).not.toContain('0px 0px');
    expect(await getLight(cards.nth(2))).toEqual(['0px 0px', '0px 0px']);

    await page.setViewportSize(phone);
    await leave(page);
    await checkpoint('descriptions-phone', grid);
    expect(await getColumns()).toBe(1);
  });
});

describe('Notification', () => {
  const getParts = (page: Page) => {
    const title = page.getByRole('heading', { name: 'Системное уведомление' });
    const root = title.locator('xpath=../../../..');
    return {
      root,
      progress: root.locator('xpath=./div[1]'),
      close: root.getByRole('button'),
    };
  };
  const getAnimation = (progress: Locator) =>
    progress.evaluate((node) => {
      const [animation] = node.getAnimations();
      return {
        state: animation.playState,
        time: Number(animation.currentTime),
      };
    });

  test('the progress stops under the mouse and goes on', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-notification-item--text', {
      settled: false,
    });
    const { root, progress } = getParts(page);
    await root.hover();
    const paused = await getAnimation(progress);
    expect(paused.state).toBe('paused');
    // The same moment in every run.
    await progress.evaluate((node) => {
      node.getAnimations()[0].currentTime = 2000;
    });
    await checkpoint('notification-paused', root);
    expect((await getAnimation(progress)).time).toBe(2000);
    // 2 of 5 seconds.
    const [rootBox, progressBox] = await Promise.all([
      getBox(root),
      getBox(progress),
    ]);
    expect(progressBox.width / rootBox.width).toBeCloseTo(0.4, 1);
    expect(progressBox.x).toBeCloseTo(rootBox.x, -1);

    await leave(page);
    await expect
      .poll(async () => (await getAnimation(progress)).time)
      .toBeGreaterThan(2100);
    expect((await getAnimation(progress)).state).toBe('running');
    // Closes itself at the end.
    await root.waitFor({ state: 'detached' });
  });

  (['info', 'warn', 'error', 'success', 'loading'] as const).forEach(
    (variant) => {
      test(`${variant}: closed by its button`, async ({ openStory }) => {
        const page = await openStory('ui-components-notification-item--text', {
          settled: false,
        });
        const { root, close } = getParts(page);
        await setArgs(page, { variant, autoClose: false });
        await handleArg(page, 'onClose');
        await leave(page);
        await checkpoint(`notification-${variant}`, root);
        const icon = close.locator('path').first();
        const idle = await getStyle(icon, 'fill');
        await close.hover();
        await checkpoint(`notification-${variant}-close-hover`, root);
        expect(await getStyle(icon, 'fill')).not.toBe(idle);
        await close.click();
        await root.waitFor({ state: 'detached' });
        expect(await takeCalls(page)).toEqual(['onClose(unknown)']);
      });
    },
  );

  test('list: closes one by one but the one under the mouse', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-notification-list--basic', {
      settled: false,
    });
    const get = (name: string) =>
      page.getByRole('heading', { name, exact: true });
    const first = get('Системное уведомление');
    // The lowest one: it doesn't move when the others close.
    const last = get('Буфер обмена');
    const { width, height } = page.viewportSize()!;
    // Closes in 5 seconds, the others in 2, 4, 6 and 8.
    await last.hover();
    for (const name of [
      'Предупреждающее уведомление',
      'Уведомление об ошибке',
      'Уведомление об успехе',
      'Системное уведомление с лоадером',
    ]) {
      await get(name).waitFor({ state: 'detached' });
    }
    expect(await last.isVisible()).toBe(true);
    await leave(page);
    await last.waitFor({ state: 'detached' });

    // The first one, without a timer, is in the corner of the page now.
    await checkpoint('notifications-last', page.locator('body'));
    const root = first.locator('xpath=../../../..');
    const box = await getBox(root);
    expect(width - box.x - box.width).toBeCloseTo(height - box.y - box.height);
    expect(width - box.x - box.width).toBeLessThan(25);
    // The empty part of the list lets the mouse through.
    expect(
      await page.evaluate(() =>
        document
          .elementFromPoint(100, window.innerHeight - 40)!
          .closest('[role="status"], [id="bothub_portal"]'),
      ),
    ).toBeNull();
    await root.getByRole('button').click();
    await first.waitFor({ state: 'detached' });
  });
});

describe('Table', () => {
  const getParts = (page: Page) => {
    const table = page.getByRole('table');
    const scroller = table.locator('..');
    return { table, scroller, root: scroller.locator('xpath=../..') };
  };
  /** The visible shadows, the side by their direction. */
  const getShadows = (scroller: Locator) =>
    scroller.evaluate((element) =>
      [...element.nextElementSibling!.children]
        .map((shadow) => getComputedStyle(shadow.firstElementChild!))
        .filter(({ opacity }) => opacity === '1')
        .map(({ backgroundImage }) =>
          backgroundImage.includes('to left') ? 'left' : 'right',
        ),
    );

  test('narrow: the wheel scrolls it sideways, shadows at its ends', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-table--basic', {
      width: 500,
    });
    const { table, scroller, root } = getParts(page);
    const cell = page.getByRole('cell', { name: 'GPT-4', exact: true });
    const last = page.getByRole('row').last().getByRole('cell').last();
    const start = await getBox(cell);
    expect((await getBox(table)).width).toBeGreaterThan(500);
    expect(await getShadows(scroller)).toEqual(['right']);
    await checkpoint('table-start', root);

    await cell.hover();
    await page.mouse.wheel(60, 0);
    await settle(page);
    expect((await getBox(cell)).x).toBeCloseTo(start.x - 60, 0);
    expect((await getShadows(scroller)).sort()).toEqual(['left', 'right']);
    await checkpoint('table-middle', root);

    await page.mouse.wheel(5000, 0);
    await settle(page);
    const [lastBox, rootBox] = await Promise.all([getBox(last), getBox(root)]);
    expect(lastBox.x + lastBox.width).toBeCloseTo(rootBox.x + rootBox.width, 0);
    expect(await getShadows(scroller)).toEqual(['left']);
    await checkpoint('table-end', root);

    await page.mouse.wheel(-5000, 0);
    await settle(page);
    expect(await getShadows(scroller)).toEqual(['right']);
  });

  test('wide: one line between cells, round corners', async ({ openStory }) => {
    const page = await openStory('ui-components-table--basic');
    const { scroller, root } = getParts(page);
    await checkpoint('table-wide', root);
    expect(await getShadows(scroller)).toEqual([]);

    const isDrawn = (width: string) => parseFloat(width) > 0;
    const rows = await page.getByRole('row').evaluateAll((nodes) =>
      nodes.map((row) =>
        [...row.children].map((cell) => {
          const style = getComputedStyle(cell);
          return {
            isHead: cell.closest('thead') !== null,
            background: style.backgroundColor,
            left:
              style.borderLeftStyle === 'none' ? '0' : style.borderLeftWidth,
            top: style.borderTopStyle === 'none' ? '0' : style.borderTopWidth,
            right:
              style.borderRightStyle === 'none' ? '0' : style.borderRightWidth,
            corners: [
              style.borderTopLeftRadius,
              style.borderTopRightRadius,
              style.borderBottomRightRadius,
              style.borderBottomLeftRadius,
            ].map((radius) => parseFloat(radius) > 0),
          };
        }),
      ),
    );
    expect(rows).toHaveLength(7);
    rows.forEach((cells, rowIndex) =>
      cells.forEach((cell, index) => {
        const isFirst = index === 0;
        const isLast = index === cells.length - 1;
        // The border of a neighbour isn't doubled.
        expect(isDrawn(cell.left)).toBe(isFirst);
        expect(isDrawn(cell.right)).toBe(true);
        // The first rows of the head and of the body.
        expect(isDrawn(cell.top)).toBe(rowIndex === 0 || rowIndex === 2);
        expect(cell.corners).toEqual([
          rowIndex === 0 && isFirst,
          rowIndex === 0 && isLast,
          rowIndex === 6 && isLast,
          rowIndex === 6 && isFirst,
        ]);
      }),
    );
    expect(rows[0][0].background).toBe(rows[1][0].background);
    expect(rows[2][0].background).not.toBe(rows[0][0].background);
  });

  test('the tooltip in the head, the arg `fullWidth`', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-table--basic');
    const { table, root } = getParts(page);
    const auto = (await getBox(table)).width;
    await page.getByRole('button').hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    // Not cut by the scrolling element.
    await checkpoint('table-tooltip', page.locator('body'));
    expect(await tooltip.innerText()).toContain('1000 Caps = 20 копеек.');
    await leave(page);
    await tooltip.waitFor({ state: 'detached' });

    await setArgs(page, { fullWidth: true });
    await checkpoint('table-full-width', root);
    const [tableBox, rootBox] = await Promise.all([
      getBox(table),
      getBox(root),
    ]);
    expect(tableBox.width).toBeCloseTo(rootBox.width, 0);
    expect(tableBox.width).toBeGreaterThan(auto);
  });
});

describe('UploadedFile', () => {
  const states = [
    ['in-progress', 2],
    ['paused', 2],
    ['done', 1],
    ['error', 2],
    ['secondary', 2],
  ] as const;
  const getParts = (root: Locator) => ({
    root,
    buttons: root.locator('button'),
    // The bar in the track: the only element with a width in percents.
    bar: root.locator('div[style*="width"]').last(),
  });
  /**
   * The story of a state. «Done» fails alone (`useTheme` outside of the
   * decorator), so the third file of the story with all of them.
   */
  const openFile = async (openStory: OpenStory, story: string) =>
    story === 'done'
      ? (await openStory('ui-components-uploadedfile--all')).locator(
          '#storybook-root > div > div >> nth=2',
        )
      : getRoot(await openStory(`ui-components-uploadedfile--${story}`));

  states.forEach(([story, count]) => {
    test(`${story}: its look and the hover of its buttons`, async ({
      openStory,
    }) => {
      const { root, buttons } = getParts(await openFile(openStory, story));
      await leave(root.page());
      await checkpoint(`file-${story}`, root);
      expect(await buttons.count()).toBe(count);
      for (const [index, button] of (await buttons.all()).entries()) {
        const icon = button.locator('svg');
        const getColors = async () => {
          await settle(root.page());
          return icon.evaluate((node) =>
            [...node.querySelectorAll('*')].map((part) => {
              const { fill, stroke } = getComputedStyle(part);
              return `${fill} ${stroke}`;
            }),
          );
        };
        const idle = await getColors();
        await button.hover();
        await checkpoint(`file-${story}-button-${index}`, root);
        expect(await getColors()).not.toEqual(idle);
        expect(await getStyle(button, 'cursor')).toBe('pointer');
      }
    });
  });

  test('the bar of every state', async ({ openStory }) => {
    const looks: string[] = [];
    for (const [story] of states) {
      const { bar } = getParts(await openFile(openStory, story));
      looks.push(
        JSON.stringify(
          await getStyles(bar, ['background-color', 'background-image']),
        ),
      );
    }
    const [inProgress, paused, done, error, secondary] = looks;
    expect(done).toBe(inProgress);
    expect(new Set([inProgress, paused, error, secondary]).size).toBe(4);
  });

  (['secondary-loading', 'with-bottom-content'] as const).forEach((story) => {
    test(`${story}: the disabled button`, async ({ openStory }) => {
      const { root, buttons } = getParts(await openFile(openStory, story));
      const remove = buttons.last();
      expect(await remove.isDisabled()).toBe(true);
      expect(await getStyle(remove, 'opacity')).toBe('0.4');
      await remove.hover({ force: true });
      await checkpoint(`file-${story}-disabled-hover`, root);
      expect(await getStyle(remove, 'cursor')).not.toBe('pointer');
    });
  });
});

describe('ImageFullScreen', () => {
  const getParts = (page: Page) => {
    const dialog = page.getByRole('dialog');
    const slides = dialog.locator('img[draggable="false"]');
    // The buttons over the image have no name.
    const arrows = dialog.getByRole('button').filter({ hasNotText: /./ });
    return {
      dialog,
      slides,
      thumbnails: dialog.locator('img[loading="lazy"]'),
      previous: arrows.first(),
      next: arrows.last(),
    };
  };
  /** The index of the slide in the middle, by its picture. */
  const getActive = async (page: Page): Promise<number> => {
    await settle(page);
    const { slides, thumbnails } = getParts(page);
    const source = await slides.evaluateAll((nodes) =>
      nodes
        .find((node) => {
          const { x, width } = node.getBoundingClientRect();
          return Math.abs(x + width / 2 - window.innerWidth / 2) < 1;
        })
        ?.getAttribute('src'),
    );
    const sources = await thumbnails.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('src')),
    );
    return sources.indexOf(source ?? null);
  };
  /** The opened one is not lit by the mouse, the active thumbnail is. */
  const getOpacities = async (page: Page) => {
    await leave(page);
    await settle(page);
    const { thumbnails } = getParts(page);
    return Promise.all(
      (await thumbnails.all()).map((thumbnail) =>
        getStyle(thumbnail, 'opacity'),
      ),
    );
  };

  test('previous and next by the buttons', async ({ openStory }) => {
    const page = await openStory('components-image-fullscreen--images');
    const { previous, next } = getParts(page);
    await leave(page);
    await checkpoint('images-second', page.locator('body'));
    expect(await getActive(page)).toBe(1);
    expect(await getOpacities(page)).toEqual(['0.6', '1', '0.6', '0.6']);

    await next.hover();
    await checkpoint('images-next-hover', page.locator('body'));
    await next.click();
    expect(await getActive(page)).toBe(2);
    expect(await getOpacities(page)).toEqual(['0.6', '0.6', '1', '0.6']);
    await checkpoint('images-third', page.locator('body'));
    await next.click();
    expect(await getActive(page)).toBe(3);
    expect(await next.isDisabled()).toBe(true);
    await leave(page);
    await checkpoint('images-last', page.locator('body'));

    await previous.click();
    await previous.click();
    await previous.click();
    expect(await getActive(page)).toBe(0);
    expect(await previous.isDisabled()).toBe(true);
    expect(await next.isDisabled()).toBe(false);
  });

  test('previous and next by the keyboard', async ({ openStory }) => {
    const page = await openStory('components-image-fullscreen--images');
    await page.keyboard.press('ArrowRight');
    expect(await getActive(page)).toBe(2);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    expect(await getActive(page)).toBe(0);
    // No further.
    await page.keyboard.press('ArrowLeft');
    expect(await getActive(page)).toBe(0);
    await leave(page);
    await checkpoint('images-first', page.locator('body'));
  });

  test('the thumbnails: hover and click', async ({ openStory }) => {
    const page = await openStory('components-image-fullscreen--images');
    const { thumbnails } = getParts(page);
    const list = thumbnails.first().locator('xpath=../../..');
    await thumbnails.first().hover();
    await checkpoint('images-thumbnail-hover', list);
    expect(await getStyle(thumbnails.first(), 'opacity')).toBe('1');
    await thumbnails.last().click();
    expect(await getActive(page)).toBe(3);
    expect(await getOpacities(page)).toEqual(['0.6', '0.6', '0.6', '1']);
  });

  test('a double click zooms, a drag moves the image', async ({
    openStory,
  }) => {
    const page = await openStory('components-image-fullscreen--images');
    const { slides, previous } = getParts(page);
    const image = slides.nth(1);
    const box = await getBox(image);
    const { x, y } = getCenter(box);
    expect(await previous.isVisible()).toBe(true);
    await page.mouse.dblclick(x, y);
    await checkpoint('images-zoomed', page.locator('body'));
    expect((await getBox(image)).width).toBeCloseTo(box.width * 2, 0);
    // The buttons are gone while it is zoomed.
    expect(
      await page
        .getByRole('dialog')
        .getByRole('button')
        .filter({ hasNotText: /./ })
        .count(),
    ).toBe(0);

    const zoomed = await getBox(image);
    await page.mouse.down();
    await page.mouse.move(x + 100, y + 60, { steps: 4 });
    await settle(page);
    await checkpoint('images-dragged', page.locator('body'));
    await page.mouse.up();
    const dragged = await getBox(image);
    expect(dragged.x).toBeCloseTo(zoomed.x + 100, 0);
    expect(dragged.y).toBeCloseTo(zoomed.y + 60, 0);

    await page.mouse.dblclick(x, y);
    await settle(page);
    expect(await getBox(image)).toEqual(box);
    expect(await previous.isVisible()).toBe(true);
  });

  const waysToClose: [way: string, close: (page: Page) => Promise<void>][] = [
    ['Escape', (page) => page.keyboard.press('Escape')],
    ['a click on the backdrop', (page) => page.mouse.click(60, 600)],
  ];
  waysToClose.forEach(([way, close], index) => {
    test(`${way} closes it`, async ({ openStory }) => {
      const page = await openStory('components-image-fullscreen--images', {
        args: 'open:!false',
      });
      const { dialog, thumbnails } = getParts(page);
      const body = page.locator('body');
      expect(await dialog.count()).toBe(0);
      await handleArg(page, 'onClose', { open: false });
      await setArgs(page, { open: true });
      await dialog.waitFor();
      await settle(page);
      expect(await getActive(page)).toBe(1);
      expect(await getStyle(body, 'overflow-y')).toBe('hidden');
      await takeCalls(page);

      // A click inside doesn't.
      await thumbnails.nth(2).click();
      await settle(page);
      expect(await takeCalls(page)).toEqual([]);
      await close(page);
      await dialog.waitFor({ state: 'detached' });
      expect(await takeCalls(page)).toEqual(['onClose']);
      expect(await getStyle(body, 'overflow-y')).toBe('visible');
      await checkpoint(`images-closed-${index}`, body);

      // It starts from its `item` again.
      await setArgs(page, { open: true });
      await dialog.waitFor();
      expect(await getActive(page)).toBe(1);
    });
  });

  test('one image: no buttons, no thumbnails', async ({ openStory }) => {
    const page = await openStory('components-image-fullscreen--basic');
    const { dialog, slides, thumbnails } = getParts(page);
    await checkpoint('image-single', page.locator('body'));
    expect(await slides.count()).toBe(1);
    expect(await thumbnails.count()).toBe(0);
    expect(await dialog.getByRole('button').count()).toBe(0);
  });

  test('a live resize: a swipe on a phone, a short screen', async ({
    openStory,
  }) => {
    const page = await openStory('components-image-fullscreen--images');
    const { slides } = getParts(page);
    const image = slides.nth(1);
    await page.setViewportSize(phone);
    await leave(page);
    await checkpoint('images-phone', page.locator('body'));
    expect((await getBox(image)).width).toBeLessThanOrEqual(256);
    // The buttons are out of the screen there: a swipe to the next slide.
    const { x, y } = getCenter(await getBox(image));
    await page.mouse.move(x + 60, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y, { steps: 5 });
    await page.mouse.up();
    expect(await getActive(page)).toBe(2);

    await page.setViewportSize({ width: 900, height: 450 });
    await leave(page);
    await checkpoint('images-short', page.locator('body'));
    expect(await getActive(page)).toBe(2);
    const box = await getBox(slides.nth(1));
    expect(box.height).toBeLessThanOrEqual(256);
    expect(box.y).toBeGreaterThan(0);
  });
});
