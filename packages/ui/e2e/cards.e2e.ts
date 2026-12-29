import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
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

const phone = { width: 375, height: 800 };

const getRoot = (page: Page) => page.locator('#storybook-root > *').first();

/** Its look, `::before` included, to tell whether the mouse changes it. */
const getLook = async (locator: Locator) => {
  await settle(locator.page());
  const properties = [
    'background-color',
    'background-image',
    'border-top-color',
    'box-shadow',
    'opacity',
    'transform',
  ] as const;
  return Promise.all([
    getStyles(locator, properties),
    getStyles(locator, properties, '::before'),
  ]);
};

describe('cards with actions', () => {
  (
    [
      ['preset', 'components-preset-card--categories', 3],
      ['bookmark', 'components-bookmark-card--basic', 2],
    ] as const
  ).forEach(([name, story, count]) => {
    test(`${name}: the actions are shown under the mouse only`, async ({
      openStory,
    }) => {
      const page = await openStory(story);
      const card = getRoot(page);
      const buttons = card.locator('button');
      const title = card.locator('span').first();
      expect(await buttons.count()).toBe(count);
      expect(await buttons.first().isVisible()).toBe(false);
      const titleBox = await getBox(title);
      await checkpoint(`${name}-idle`, card);

      await card.hover();
      await checkpoint(`${name}-hover`, card);
      for (const button of await buttons.all()) {
        expect(await button.isVisible()).toBe(true);
      }
      // The place of the actions is kept: the title doesn't move.
      expect(await getBox(title)).toEqual(titleBox);

      const icon = buttons.last().locator('path').first();
      const idle = await getStyles(icon, ['fill', 'stroke']);
      await buttons.last().hover();
      await checkpoint(`${name}-action-hover`, card);
      expect(await getStyles(icon, ['fill', 'stroke'])).not.toEqual(idle);

      await leave(page);
      await settle(page);
      expect(await buttons.first().isVisible()).toBe(false);
    });

    test(`${name}: the actions are always shown on a touch screen`, async ({
      openStory,
    }) => {
      const page = await openStory(story, { ...phone, touch: true });
      const card = getRoot(page);
      const buttons = card.locator('button');
      expect(await buttons.first().isVisible()).toBe(true);
      expect(await buttons.last().isVisible()).toBe(true);
      await checkpoint(`${name}-touch`, card);
    });

    test(`${name}: the arg \`color\` paints its line`, async ({
      openStory,
    }) => {
      const page = await openStory(story);
      const line = getRoot(page).locator('xpath=./div[1]/div[1]');
      const accent = await getStyle(line, 'background-color');
      await setArgs(page, { color: 'rgb(242, 156, 28)' });
      await checkpoint(`${name}-color`, getRoot(page));
      expect(await getStyle(line, 'background-color')).toBe(
        'rgb(242, 156, 28)',
      );
      expect(accent).not.toBe('rgb(242, 156, 28)');
    });
  });

  test('preset, loading: a loader instead of the actions', async ({
    openStory,
  }) => {
    const page = await openStory('components-preset-card--loading');
    const card = getRoot(page);
    expect(await getStyle(card, 'cursor')).toBe('progress');
    await card.hover();
    await checkpoint('preset-loading-hover', card);
    expect(await card.locator('button').count()).toBe(0);
    expect(await card.locator('svg').isVisible()).toBe(true);
  });

  test('preset, a long name and description: cut, with a tooltip', async ({
    openStory,
  }) => {
    const page = await openStory('components-preset-card--basic');
    const card = getRoot(page);
    const tooltip = page.getByRole('tooltip');
    const name = 'Режим разработчика '.repeat(6).trim();
    const title = card.locator('span').first();
    // A short one has no tooltip.
    await title.hover();
    await settle(page);
    expect(await tooltip.count()).toBe(0);
    await leave(page);

    await setArgs(page, { name });
    await page.getByText(`${name.slice(0, 84)}...`).hover();
    await tooltip.waitFor();
    await checkpoint('preset-long-name', page.locator('body'));
    expect(await tooltip.innerText()).toBe(name);
    const [cardBox, tooltipBox] = await Promise.all([
      getBox(title),
      getBox(tooltip),
    ]);
    // Above the name.
    expect(tooltipBox.y + tooltipBox.height).toBeLessThanOrEqual(cardBox.y);
    await leave(page);
    await tooltip.waitFor({ state: 'detached' });
  });

  test('bookmark, a long name: one line with an ellipsis', async ({
    openStory,
  }) => {
    const page = await openStory('components-bookmark-card--long-name');
    const card = getRoot(page);
    const title = card.locator('span').first();
    await card.hover();
    await checkpoint('bookmark-long-name', card);
    expect(await getStyle(title, 'text-overflow')).toBe('ellipsis');
    const [titleBox, actionBox] = await Promise.all([
      getBox(title),
      getBox(card.locator('button').first()),
    ]);
    // One line, not under the actions.
    expect(titleBox.height).toBeLessThan(25);
    expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(actionBox.x);
  });

  test('preset list: the hover of one card only', async ({ openStory }) => {
    const page = await openStory('components-preset-list--basic');
    const buttons = page.getByRole('button');
    await leave(page);
    await checkpoint('preset-list', page.locator('body'));
    expect(await buttons.count()).toBe(0);
    await page.getByText('Режим разработчика', { exact: true }).nth(1).hover();
    await checkpoint('preset-list-hover', page.locator('body'));
    // The ones of the other cards are hidden from the roles.
    expect(await buttons.count()).toBe(3);
  });
});

describe('Bookmark, a tab', () => {
  test('hover, activation and the close button', async ({ openStory }) => {
    const page = await openStory('ui-components-bookmark-item--basic');
    const tab = getRoot(page);
    const text = tab.locator('span').first();
    const close = tab.getByRole('button');
    await handleArg(page, 'onClick', { active: true });
    const idle = await getStyle(tab, 'box-shadow');
    const idleColor = await getStyle(text, 'color');
    await checkpoint('bookmark-tab-idle', tab);
    await tab.hover();
    await checkpoint('bookmark-tab-hover', tab);
    expect(await getStyle(tab, 'box-shadow')).not.toBe(idle);

    await text.click();
    await expect.poll(() => getStyle(tab, 'cursor')).toBe('default');
    await checkpoint('bookmark-tab-active', tab);
    expect(await getStyle(text, 'color')).not.toBe(idleColor);
    // An active one has no hover look.
    expect(await getStyle(tab, 'box-shadow')).toBe(idle);
    expect(await takeCalls(page)).toEqual(['onClick']);

    await handleArg(page, 'onClose', { active: false });
    await close.hover();
    await checkpoint('bookmark-tab-close-hover', tab);
    await close.click();
    // Closed, not activated by the same click.
    expect(await takeCalls(page)).toEqual(['onClose']);
  });

  test('list: the hover of an inactive one only', async ({ openStory }) => {
    const page = await openStory('components-bookmark-list--basic');
    const list = getRoot(page);
    const getTab = (name: string) =>
      page.getByText(name, { exact: true }).locator('..');
    const active = getTab('Работа');
    const tab = getTab('Диплом');
    await leave(page);
    await checkpoint('bookmark-list', list);
    const idle = await getLook(active);
    expect(await getLook(tab)).not.toEqual(idle);
    await active.hover();
    expect(await getLook(active)).toEqual(idle);
    await tab.hover();
    await checkpoint('bookmark-list-hover', list);
    expect(await getStyle(tab, 'box-shadow')).not.toBe('none');
    expect(await getStyle(getTab('Код'), 'box-shadow')).toBe('none');
  });

  test('list on a phone: the wheel scrolls it sideways', async ({
    openStory,
  }) => {
    const page = await openStory('components-bookmark-list--basic', phone);
    const list = getRoot(page);
    const last = page.getByText('Для реферата').locator('..');
    const add = page.getByRole('button').last();
    const addBox = await getBox(add);
    await checkpoint('bookmark-list-phone', list);
    expect((await getBox(last)).x).toBeGreaterThan(phone.width);

    await page.getByText('Работа').hover();
    await page.mouse.wheel(0, 3000);
    await settle(page);
    const lastBox = await getBox(last);
    expect(lastBox.x + lastBox.width).toBeLessThanOrEqual(addBox.x);
    // The add button doesn't move.
    expect(await getBox(add)).toEqual(addBox);
    await leave(page);
    await checkpoint('bookmark-list-phone-end', list);
  });

  test('a long name is cut', async ({ openStory }) => {
    const page = await openStory('ui-components-bookmark-item--long-name');
    const tab = getRoot(page);
    await tab.hover();
    await checkpoint('bookmark-tab-long', tab);
    expect((await getBox(tab)).width).toBeLessThan(340);
    expect(await getStyle(tab.locator('span').first(), 'text-overflow')).toBe(
      'ellipsis',
    );
  });
});

describe('Referral', () => {
  const link = 'https://bothub.chat/?invitedBy=xfpyL2Gt3y86vYOAus0Fa';

  test('a click on a link shows a check until the focus leaves', async ({
    openStory,
  }) => {
    const page = await openStory('components-referral-card--basic');
    const card = getRoot(page);
    const field = page.getByText(link).locator('..');
    const code = page.getByText('T2Yasv23azILMH21').locator('..');
    const getIcon = (locator: Locator) =>
      locator.locator('svg').evaluate((node) => node.innerHTML);
    const copy = await getIcon(field);
    expect(await getIcon(code)).toBe(copy);
    await field.hover();
    await checkpoint('referral-link-hover', card);
    expect(await getStyle(field, 'cursor')).toBe('pointer');

    await field.click();
    await checkpoint('referral-link-copied', card);
    expect(await getIcon(field)).not.toBe(copy);
    expect(await getIcon(code)).toBe(copy);
    expect(await hasFocus(field)).toBe(true);
    // `:focus`: it can't be copied again.
    expect(await getStyle(field, 'cursor')).toBe('default');

    await code.click();
    await settle(page);
    expect(await getIcon(field)).toBe(copy);
    expect(await getIcon(code)).not.toBe(copy);
    expect(await getStyle(field, 'cursor')).toBe('pointer');
  });

  test('a live resize: the link is cut, the layout is a column', async ({
    openStory,
  }) => {
    const page = await openStory('components-referral-card--ai');
    const card = getRoot(page);
    const text = page.getByText(link);
    const button = page.getByRole('button', { name: 'Вывести средства' });
    const name = page.getByText('Реферальная система с ChatGPT-4');
    const isCut = () =>
      text.evaluate(
        ({ scrollWidth, clientWidth }) => scrollWidth > clientWidth,
      );
    await checkpoint('referral-ai-desktop', card);
    expect((await getBox(text)).x).toBeGreaterThan(
      (await getBox(name)).x + 200,
    );
    expect(await isCut()).toBe(true);

    await page.setViewportSize({ width: 900, height: 800 });
    await checkpoint('referral-ai-tablet', card);
    expect((await getBox(text)).y).toBeGreaterThan(
      (await getBox(name)).y + 100,
    );

    await page.setViewportSize(phone);
    await checkpoint('referral-ai-phone', card);
    const [cardBox, buttonBox, textBox] = await Promise.all([
      getBox(card),
      getBox(button),
      getBox(text),
    ]);
    // The button takes the whole width.
    expect(buttonBox.width).toBeGreaterThan(cardBox.width * 0.85);
    expect(await isCut()).toBe(true);
    expect(textBox.width).toBeLessThan(230);
  });

  test('radio: hover and selection', async ({ openStory }) => {
    const page = await openStory('components-referral-radio--basic');
    const card = getRoot(page);
    const input = page.getByRole('radio');
    const content = card.locator('label').first();
    await handleArg(page, 'onChange', { checked: true });
    const idle = await getStyle(card, 'border-top-color');
    await checkpoint('referral-radio-idle', card);
    expect(await getStyle(content, 'cursor')).toBe('pointer');

    await card.hover();
    await checkpoint('referral-radio-hover', card);
    const accent = await getStyle(card, 'border-top-color');
    expect(accent).not.toBe(idle);

    // Anywhere on the card.
    await page.getByText('Подарочная подписка:').click();
    await expect.poll(() => input.isChecked()).toBe(true);
    await leave(page);
    await checkpoint('referral-radio-checked', card);
    expect(await getStyle(card, 'border-top-color')).toBe(accent);
    expect(await getStyle(content, 'cursor')).toBe('default');
    expect(await takeCalls(page)).toEqual(['onChange']);
  });
});

describe('Tariff', () => {
  test('a radio card: hover and selection', async ({ openStory }) => {
    const page = await openStory('components-tariff-card--deluxe');
    const root = getRoot(page);
    const card = page.getByRole('heading').locator('xpath=../../..');
    const input = page.getByRole('radio');
    await handleArg(page, 'onClick', { selected: true });
    const idle = await getLook(card);
    await checkpoint('tariff-idle', root);
    expect(await getStyle(card, 'cursor')).toBe('pointer');
    await card.hover();
    await checkpoint('tariff-hover', root);
    expect(await getLook(card)).not.toEqual(idle);

    await card.click();
    await expect.poll(() => input.isChecked()).toBe(true);
    await checkpoint('tariff-selected', root);
    expect(await takeCalls(page)).toEqual(['onClick']);
    expect(await getStyle(card, 'background-image')).toContain('gradient');
    expect(await getStyle(card, 'pointer-events')).toBe('none');
  });

  test('a button card: the button comes under the mouse or with the focus', async ({
    openStory,
  }) => {
    const page = await openStory('components-tariff-card--purchase');
    const root = getRoot(page);
    const button = page.getByRole('button', { name: 'Приобрести' });
    const container = button.locator('..');
    await leave(page);
    await checkpoint('tariff-purchase-idle', root);
    expect(await getStyles(container, ['opacity', 'pointer-events'])).toEqual({
      opacity: '0',
      'pointer-events': 'none',
    });
    const hidden = await getBox(button);

    await page.getByRole('heading', { name: 'Elite' }).hover();
    await checkpoint('tariff-purchase-hover', root);
    expect(
      await getStyles(container, ['opacity', 'pointer-events', 'transform']),
    ).toEqual({
      opacity: '1',
      'pointer-events': 'auto',
      transform: 'matrix(1, 0, 0, 1, 0, 0)',
    });
    // It moves up.
    expect((await getBox(button)).y).toBeLessThan(hidden.y);
    const idle = await getLook(button);
    await button.hover();
    expect(await getLook(button)).not.toEqual(idle);
    await checkpoint('tariff-purchase-button-hover', root);

    await leave(page);
    await settle(page);
    expect(await getStyle(container, 'opacity')).toBe('0');
    await page.keyboard.press('Tab');
    expect(await hasFocus(button)).toBe(true);
    await checkpoint('tariff-purchase-focus', root);
    expect(await getStyle(container, 'opacity')).toBe('1');
  });

  test('a button card on a touch screen: no button', async ({ openStory }) => {
    const page = await openStory('components-tariff-card--purchase', {
      ...phone,
      touch: true,
    });
    const root = getRoot(page);
    await checkpoint('tariff-purchase-touch', root);
    expect(await root.locator('button').isVisible()).toBe(false);
  });

  test('enterprise: the button is always there, the card has no hover', async ({
    openStory,
  }) => {
    const page = await openStory('components-tariff-card--enterprise');
    const root = getRoot(page);
    const button = page.getByText('Обсудить', { exact: true });
    const card = page.getByRole('heading').locator('xpath=../../..');
    const idle = await getLook(card);
    await checkpoint('tariff-enterprise-idle', root);
    expect(await button.isVisible()).toBe(true);
    await page.getByRole('heading').hover();
    expect(await getLook(card)).toEqual(idle);
    await button.hover();
    await checkpoint('tariff-enterprise-button-hover', root);
  });

  test('list: hover, and one column on a phone', async ({ openStory }) => {
    const page = await openStory('components-tariff-list--basic');
    const list = page.locator('form');
    await leave(page);
    await checkpoint('tariff-list', list);
    await page.getByRole('heading', { name: 'Premium' }).hover();
    await checkpoint('tariff-list-hover', list);
    const getColumns = async () => {
      await settle(page);
      return list.evaluate(
        (node) =>
          new Set(
            [...node.children].map((card) => card.getBoundingClientRect().x),
          ).size,
      );
    };
    expect(await getColumns()).toBe(2);
    await page.setViewportSize(phone);
    expect(await getColumns()).toBe(1);
    await checkpoint('tariff-list-phone', list);
  });
});

describe('banners', () => {
  const getHeight = async (locator: Locator) => (await getBox(locator)).height;

  test('BothubApp: hover, and the layout of a phone', async ({ openStory }) => {
    const page = await openStory('components-banner-bothubapp--basic');
    const banner = page.locator('#storybook-root a').first();
    await leave(page);
    await checkpoint('app-banner-idle', banner);
    const shade = banner.locator('div').first();
    const idle = await getStyle(shade, 'opacity', '::after');
    await banner.hover();
    await checkpoint('app-banner-hover', banner);
    expect(await getStyle(shade, 'opacity', '::after')).not.toBe(idle);
    await leave(page);
    await page.setViewportSize({ width: 900, height: 800 });
    await checkpoint('app-banner-tablet', banner);
    await page.setViewportSize(phone);
    await checkpoint('app-banner-phone', banner);
    expect((await getBox(banner)).width).toBeLessThanOrEqual(phone.width);
  });

  test('BothubApp, mini: brighter under the mouse', async ({ openStory }) => {
    const page = await openStory('components-banner-bothubapp-mini--basic');
    const banner = page.getByRole('link');
    await leave(page);
    await settle(page);
    expect(await getStyle(banner, 'opacity', '::before')).toBe('0.2');
    await checkpoint('app-banner-mini-idle', banner);
    await banner.hover();
    await checkpoint('app-banner-mini-hover', banner);
    expect(await getStyle(banner, 'opacity', '::before')).toBe('0.4');
    await page.setViewportSize(phone);
    await leave(page);
    await checkpoint('app-banner-mini-phone', banner);
  });

  (['main', 'dashboard'] as const).forEach((variant) => {
    test(`BlackFriday, ${variant}: a picture per width`, async ({
      openStory,
    }) => {
      const page = await openStory('components-banner-blackfriday--basic');
      await setArgs(page, { $variant: variant });
      const banner = getRoot(page);
      const pictures = banner.locator('img').locator('visible=true');
      const sources: (string | null)[] = [];
      for (const [name, width] of [
        ['desktop', 1280],
        ['tablet', 900],
        ['phone', 375],
      ] as const) {
        await page.setViewportSize({ width, height: 800 });
        await checkpoint(`black-friday-${variant}-${name}`, banner);
        // The wave comes before the pictures, on a phone only.
        expect(await pictures.count()).toBe(name === 'phone' ? 2 : 1);
        sources.push(await pictures.last().getAttribute('src'));
      }
      expect(new Set(sources).size).toBe(3);
      expect(await getHeight(banner)).toBeGreaterThan(200);
    });
  });

  test('BlackFriday, mini: the layout of a phone', async ({ openStory }) => {
    const page = await openStory('components-banner-blackfriday-mini--basic');
    const banner = getRoot(page);
    await checkpoint('black-friday-mini', banner);
    await page.setViewportSize(phone);
    await checkpoint('black-friday-mini-phone', banner);
    expect(await getStyle(banner, 'overflow-x')).toBe('hidden');
  });
});

describe('skeletons have no interactive look', () => {
  (
    [
      ['preset', 'components-preset-card--skeleton', 'progress'],
      ['bookmark', 'components-bookmark-card--skeleton', 'progress'],
      ['bookmark-tab', 'ui-components-bookmark-item--skeleton', 'pointer'],
      ['referral', 'components-referral-card--skeleton', 'auto'],
      ['referral-radio', 'components-referral-radio--skeleton', 'auto'],
    ] as const
  ).forEach(([name, story, cursor]) => {
    test(name, async ({ openStory }) => {
      const page = await openStory(story);
      const card = getRoot(page);
      await leave(page);
      const idle = await getLook(card);
      await checkpoint(`skeleton-${name}`, card);
      expect(await getStyle(card, 'cursor')).toBe(cursor);
      await card.hover();
      const hovered = await getLook(card);
      // The pulse of the tab animates its shadow all the time.
      if (name !== 'bookmark-tab') {
        expect(hovered).toEqual(idle);
      }
      await checkpoint(`skeleton-${name}-hover`, card);
      expect(await page.getByRole('button').count()).toBe(0);
    });
  });
});
