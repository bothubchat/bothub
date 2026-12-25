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
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
  type OpenStory,
} from './harness';

const transparent = 'rgba(0, 0, 0, 0)';
const turned = 'matrix(-1, 0, 0, -1, 0, 0)';

/** The box of the value; the label and the error are around it. */
const getField = (page: Page) =>
  page.locator('#storybook-root > div > div').first();

/** The arrow is at the end of the field, away from its chips and buttons. */
const getArrow = (page: Page) => getField(page).locator('svg').last();

/**
 * The list is in the portal and stays there, inert, while it is closed. The
 * element itself has no height, its first child is what one sees.
 */
const getPopup = (page: Page) =>
  page.locator('#bothub_portal > div').first().locator('xpath=./div');

const waitForPopup = async (page: Page, state: 'open' | 'closed') => {
  await page
    .locator(
      `#bothub_portal > div${state === 'open' ? ':not([inert])' : '[inert]'}`,
    )
    .first()
    .waitFor({ state: 'attached' });
  await settle(page);
};

const isOpen = async (page: Page): Promise<boolean> => {
  await settle(page);
  return getPopup(page)
    .locator('..')
    .evaluate((node) => !node.hasAttribute('inert'));
};

const open = async (page: Page) => {
  await getArrow(page).click();
  await waitForPopup(page, 'open');
};

/** The row of an option, by its text. */
const getOption = (page: Page, text: string) =>
  getPopup(page)
    .getByText(text, { exact: true })
    .first()
    .locator('xpath=ancestor::*[@data-index][1]');

const choose = async (page: Page, text: string) => {
  await getOption(page, text).click();
  await waitForPopup(page, 'closed');
};

/** The scrolling element of the options and the shadows before and after it. */
const getScroller = (page: Page) =>
  getPopup(page)
    .locator('[data-index]')
    .first()
    .locator('xpath=ancestor::*[following-sibling::*][1]');

const getShadows = async (page: Page) => {
  await settle(page);
  const scroller = getScroller(page);
  return {
    top: await getStyle(
      scroller.locator('xpath=preceding-sibling::*'),
      'opacity',
    ),
    bottom: await getStyle(
      scroller.locator('xpath=following-sibling::*'),
      'opacity',
    ),
  };
};

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

const select = (name: string) => `ui-components-fields-select--${name}`;

describe('SelectField: the list', () => {
  test('a click opens it under the field, the next one closes it', async ({
    openStory,
  }) => {
    const page = await openStory(select('basic'));
    const field = getField(page);
    const popup = getPopup(page);
    await leave(page);
    const idle = await getStyle(field, 'border-top-color');
    const placeholder = page.getByText('Placeholder');
    const idleText = await getStyle(placeholder, 'color');
    await checkpoint('select-idle', field);
    expect(await getStyle(field, 'cursor')).toBe('pointer');
    await field.hover();
    await checkpoint('select-hover', field);
    const accent = await getStyle(field, 'border-top-color');
    expect(accent).not.toBe(idle);
    expect(await isOpen(page)).toBe(false);

    await field.click();
    await waitForPopup(page, 'open');
    await leave(page);
    await checkpoint('select-open', page.locator('body'));
    const [fieldBox, popupBox] = await Promise.all([
      getBox(field),
      getBox(popup),
    ]);
    expect(popupBox.x).toBeCloseTo(fieldBox.x, 0);
    expect(popupBox.width).toBeCloseTo(fieldBox.width, 0);
    const gap = popupBox.y - fieldBox.y - fieldBox.height;
    expect(gap).toBeGreaterThan(5);
    expect(gap).toBeLessThanOrEqual(10);
    expect(await getStyle(field, 'border-top-color')).toBe(accent);
    expect(await getStyle(placeholder, 'color')).not.toBe(idleText);
    expect(await getStyle(getArrow(page), 'transform')).toBe(turned);

    await field.click();
    await waitForPopup(page, 'closed');
    await leave(page);
    await checkpoint('select-closed', page.locator('body'));
    expect(
      await getStyles(popup.locator('..'), ['opacity', 'pointer-events']),
    ).toEqual({ opacity: '0', 'pointer-events': 'none' });
    expect(await getStyle(field, 'border-top-color')).toBe(idle);
    expect(await getStyle(getArrow(page), 'transform')).toBe(
      'matrix(1, 0, 0, 1, 0, 0)',
    );
  });

  test('near the bottom of the screen it opens above the field', async ({
    openStory,
  }) => {
    const page = await openStory(select('basic'), { height: 450 });
    await open(page);
    await leave(page);
    await checkpoint('select-above', page.locator('body'));
    const [fieldBox, popupBox] = await Promise.all([
      getBox(getField(page)),
      getBox(getPopup(page)),
    ]);
    const gap = fieldBox.y - popupBox.y - popupBox.height;
    expect(gap).toBeGreaterThan(5);
    expect(gap).toBeLessThanOrEqual(10);
    expect(popupBox.x).toBeCloseTo(fieldBox.x, 0);
    expect(popupBox.width).toBeCloseTo(fieldBox.width, 0);
    await choose(page, 'Vue');

    // Back below, with the space for it.
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    expect((await getBox(getPopup(page))).y).toBeGreaterThan(fieldBox.y);
  });

  const waysToClose: [way: string, close: (page: Page) => Promise<void>][] = [
    ['a click outside', (page) => page.mouse.click(900, 700)],
    ['a scroll of the page', (page) => page.mouse.wheel(0, 100)],
    [
      'a resize of the window',
      (page) => page.setViewportSize({ width: 1200, height: 800 }),
    ],
  ];
  waysToClose.forEach(([way, close]) => {
    test(`${way} closes it`, async ({ openStory }) => {
      const page = await openStory(select('basic'));
      await page.evaluate(() => {
        const content = document.createElement('div');
        content.style.height = '1000px';
        document.body.append(content);
      });
      await open(page);
      await page.mouse.move(900, 700);
      await close(page);
      await waitForPopup(page, 'closed');
      expect(await getStyle(getArrow(page), 'transform')).not.toBe(turned);
    });
  });

  test('a long list scrolls with the wheel, shadows at its ends', async ({
    openStory,
  }) => {
    const page = await openStory(select('basic'));
    await open(page);
    const scroller = getScroller(page);
    const getTop = () => scroller.evaluate(({ scrollTop }) => scrollTop);
    expect(await getShadows(page)).toEqual({ top: '0', bottom: '1' });

    await getOption(page, 'Svelte').hover();
    await page.mouse.wheel(0, 100);
    expect(await getShadows(page)).toEqual({ top: '1', bottom: '1' });
    expect(await getTop()).toBe(100);
    await leave(page);
    await checkpoint('select-scrolled', getPopup(page));

    await getOption(page, 'Storybook').hover();
    await page.mouse.wheel(0, 5000);
    expect(await getShadows(page)).toEqual({ top: '1', bottom: '0' });
    await leave(page);
    await checkpoint('select-scrolled-end', getPopup(page));
    const end = await getTop();
    await choose(page, 'o3-mini');
    expect(await getText(getField(page))).toBe('o3-mini');

    // It opens where it was left.
    await open(page);
    expect(await getTop()).toBe(end);
    await getOption(page, 'o3-mini').hover();
    await page.mouse.wheel(0, -5000);
    expect(await getShadows(page)).toEqual({ top: '0', bottom: '1' });
  });
});

describe('SelectField: the options', () => {
  test('hover, press, choice, the look of the chosen one', async ({
    openStory,
  }) => {
    const page = await openStory(select('basic'));
    await handleArg(page, 'onValueChange');
    await open(page);
    const popup = getPopup(page);
    const vue = getOption(page, 'Vue');
    const react = getOption(page, 'React');
    expect(await getBackground(vue)).toBe(transparent);
    await vue.hover();
    await checkpoint('option-hover', popup);
    const hovered = await getBackground(vue);
    expect(hovered).not.toBe(transparent);
    expect(await getBackground(react)).toBe(transparent);
    expect(await getStyle(vue, 'cursor')).toBe('pointer');

    await page.mouse.down();
    await checkpoint('option-pressed', popup);
    const accent = await getBackground(vue);
    expect(accent).not.toBe(hovered);
    await page.mouse.up();
    await waitForPopup(page, 'closed');
    await leave(page);
    await checkpoint('option-chosen', page.locator('body'));
    expect(await getText(getField(page))).toBe('Vue');
    expect(await takeCalls(page)).toEqual(['onValueChange(Vue)']);

    await open(page);
    await leave(page);
    await checkpoint('option-selected', popup);
    expect(await getBackground(vue)).toBe(accent);
    expect(await getStyle(vue, 'cursor')).toBe('default');
    await vue.hover();
    expect(await getBackground(vue)).toBe(accent);

    await choose(page, 'React');
    expect(await getText(getField(page))).toBe('React');
    await open(page);
    await leave(page);
    expect(await getBackground(react)).toBe(accent);
    expect(await getBackground(vue)).toBe(transparent);
  });

  test('icon: a disabled option has a tooltip and can not be chosen', async ({
    openStory,
  }) => {
    const page = await openStory(select('icon'));
    await open(page);
    const popup = getPopup(page);
    const claude = getOption(page, 'Claude 2');
    await claude.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('option-disabled-tooltip', page.locator('body'));
    expect(await getText(tooltip)).toContain('Elite');
    expect(await getStyle(claude, 'cursor')).toBe('not-allowed');
    expect(await getStyle(claude.locator('xpath=./div[1]'), 'opacity')).toBe(
      '0.5',
    );
    await claude.click();
    expect(await isOpen(page)).toBe(true);
    await leave(page);
    await tooltip.waitFor({ state: 'detached' });

    await choose(page, 'DALL-E');
    await leave(page);
    await checkpoint('select-icon-value', getField(page));
    // The icon is in the field too.
    expect(await getField(page).locator('svg').count()).toBe(2);
    await open(page);
    await leave(page);
    await checkpoint('option-icon-selected', popup);
  });

  test('color: a square before the text, in the field too', async ({
    openStory,
  }) => {
    const page = await openStory(select('color'));
    await open(page);
    await leave(page);
    await checkpoint('select-colors', getPopup(page));
    const square = getOption(page, 'Blue').locator('span').first();
    expect(await getStyle(square, 'background-color')).toBe('rgb(0, 0, 255)');
    await choose(page, 'Blue');
    await leave(page);
    await checkpoint('select-color-value', getField(page));
    const value = page.getByText('Blue').first();
    expect(
      await getStyle(
        value.locator('xpath=preceding-sibling::span'),
        'background-color',
      ),
    ).toBe('rgb(0, 0, 255)');
  });

  test('plans: a hover background of its own', async ({ openStory }) => {
    const page = await openStory(select('plans'));
    await open(page);
    const popup = getPopup(page);
    const premium = getOption(page, 'Premium');
    const elite = getOption(page, 'Elite');
    await premium.hover();
    await checkpoint('plan-hover', popup);
    expect(await getBackground(premium)).not.toBe(transparent);
    await elite.hover();
    await checkpoint('plan-gradient-hover', popup);
    expect(await getBackground(premium)).toBe(transparent);
    expect(await getStyle(elite, 'background-image', '::before')).toContain(
      'gradient',
    );
    // Centered.
    const [optionBox, contentBox] = await Promise.all([
      getBox(elite),
      getBox(elite.locator('xpath=./div')),
    ]);
    expect(getCenter(contentBox).x).toBeCloseTo(getCenter(optionBox).x, 0);
  });

  test('sort: labels and dividers are not options', async ({ openStory }) => {
    const page = await openStory(select('sort'));
    await open(page);
    const popup = getPopup(page);
    const label = popup.getByText('По цене');
    await label.click();
    expect(await isOpen(page)).toBe(true);
    await checkpoint('select-labels', popup);
    await getOption(page, 'По убыванию').hover();
    await checkpoint('select-labels-hover', popup);
    await choose(page, 'По убыванию');
    expect(await getText(getField(page))).toBe('По убыванию');
  });

  test('bold: an option that only acts, a collapse', async ({ openStory }) => {
    const page = await openStory(select('bold'));
    await open(page);
    const popup = getPopup(page);
    await popup.getByText('Сортировать').click();
    await popup.getByText('По возрастанию').waitFor();
    await checkpoint('select-bold', popup);
    const more = popup.getByText('Показать еще');
    await more.scrollIntoViewIfNeeded();
    expect(await getStyle(more, 'font-weight')).toBe('500');
    await choose(page, 'Показать еще');
    expect(await getText(getField(page))).toBe('');
  });

  (['small', 'medium', 'large'] as const).forEach((size) => {
    test(`${size}: its rows and a collapse`, async ({ openStory }) => {
      const page = await openStory(select(`${size}-size`));
      await open(page);
      const popup = getPopup(page);
      const head = popup.getByText('ChatGPT').locator('xpath=../..');
      const arrow = head.locator('svg').last();
      await leave(page);
      await checkpoint(`select-${size}`, popup);
      const { height } = await getBox(getOption(page, 'Vue'));
      const idle = await getBackground(head);
      expect(await getStyle(arrow, 'transform')).not.toBe(turned);

      await head.hover();
      await checkpoint(`collapse-${size}-hover`, popup);
      expect(await getBackground(head)).not.toBe(idle);
      await head.click();
      const option = getOption(page, 'gpt-4o-mini');
      await option.waitFor();
      await leave(page);
      await checkpoint(`collapse-${size}-open`, popup);
      expect(await getStyle(arrow, 'transform')).toBe(turned);
      expect(await isOpen(page)).toBe(true);
      expect((await getBox(option)).height).toBeCloseTo(height, 0);

      await option.click();
      await waitForPopup(page, 'closed');
      expect(await getText(getField(page))).toBe('gpt-4o-mini');
      await open(page);
      await head.click();
      await option.waitFor({ state: 'detached' });

      const range = { small: [28, 32], medium: [34, 38], large: [28, 36] };
      expect(height).toBeGreaterThan(range[size][0]);
      expect(height).toBeLessThan(range[size][1]);
    });
  });

  test('radio: one is selected, with a gradient', async ({ openStory }) => {
    const page = await openStory(select('radio'));
    await open(page);
    const popup = getPopup(page);
    const option = getOption(page, 'o1-mini');
    const getFill = () => getStyle(option, 'background-color', '::before');
    await checkpoint('select-radio', popup);
    const idle = await getFill();
    await option.hover();
    await checkpoint('select-radio-hover', popup);
    expect(await getFill()).not.toBe(idle);
    await option.click();
    await waitForPopup(page, 'closed');
    await leave(page);
    await checkpoint('select-radio-value', getField(page));
    expect(await getText(getField(page))).toBe('o1-mini');

    await open(page);
    await leave(page);
    await checkpoint('select-radio-selected', popup);
    expect(await option.getByRole('radio').isChecked()).toBe(true);
    expect(await getStyle(option, 'background-image', '::before')).toContain(
      'gradient',
    );
    expect(await popup.locator('input:checked').count()).toBe(1);
  });

  test('checkbox: the list stays open, a click toggles one', async ({
    openStory,
  }) => {
    const page = await openStory(select('checkbox'));
    await open(page);
    const popup = getPopup(page);
    const first = getOption(page, 'Александра Эрурин');
    const second = getOption(page, 'Тимур Майнкрафтович');
    const isChecked = (option: Locator) =>
      option.getByRole('checkbox').isChecked();
    await first.hover();
    await checkpoint('select-checkbox-hover', popup);
    expect(await getStyle(first, 'background-color', '::before')).not.toBe(
      transparent,
    );
    await first.click();
    await second.click();
    expect(await isOpen(page)).toBe(true);
    expect([await isChecked(first), await isChecked(second)]).toEqual([
      true,
      true,
    ]);
    await leave(page);
    await checkpoint('select-checkbox-checked', popup);
    await first.click();
    expect([await isChecked(first), await isChecked(second)]).toEqual([
      false,
      true,
    ]);
  });

  test('before and after: the last part does not scroll', async ({
    openStory,
  }) => {
    const page = await openStory(select('with-before-and-after'));
    await open(page);
    await leave(page);
    await checkpoint('select-after', page.locator('body'));
    const popup = getPopup(page);
    const before = popup.getByText('React').first();
    const after = popup.getByText('React').last();
    const [beforeBox, afterBox] = await Promise.all([
      getBox(before),
      getBox(after),
    ]);
    await before.hover();
    await page.mouse.wheel(0, 60);
    await settle(page);
    expect((await getBox(before)).y).toBeCloseTo(beforeBox.y - 60, 0);
    expect((await getBox(after)).y).toBe(afterBox.y);
  });
});

describe('SelectField: several values', () => {
  test('chips are added in rows and removed', async ({ openStory }) => {
    const page = await openStory(select('multiple'));
    const field = getField(page);
    await handleArg(page, 'onValueChange');
    const empty = await getBox(field);
    for (const text of ['React', 'Vue', 'Svelte', 'Node.js']) {
      await open(page);
      await choose(page, text);
    }
    expect((await takeCalls(page)).length).toBe(4);
    await leave(page);
    await checkpoint('select-chips', field);
    expect(await field.locator('button').count()).toBe(4);
    expect((await getBox(field)).height).toBeGreaterThan(empty.height + 20);
    expect(await page.getByText('Placeholder').count()).toBe(0);

    await open(page);
    await leave(page);
    await checkpoint('select-chips-open', page.locator('body'));
    // The list is under the grown field, its options are selected.
    const [fieldBox, popupBox] = await Promise.all([
      getBox(field),
      getBox(getPopup(page)),
    ]);
    expect(popupBox.y).toBeGreaterThan(fieldBox.y + fieldBox.height);
    const selected = await getBackground(getOption(page, 'Vue'));
    expect(selected).not.toBe(transparent);
    expect(await getBackground(getOption(page, 'Svelte'))).toBe(selected);
    await getArrow(page).click();
    await waitForPopup(page, 'closed');

    const remove = field.locator('button').nth(1);
    await remove.hover();
    await checkpoint('select-chip-hover', field);
    await remove.click();
    await field.getByText('Vue').waitFor({ state: 'detached' });
    // The click on the chip doesn't open the list.
    expect(await isOpen(page)).toBe(false);
    expect((await field.innerText()).split('\n')).toEqual([
      'React',
      'Svelte',
      'Node.js',
    ]);
    await open(page);
    expect(await getBackground(getOption(page, 'Vue'))).toBe(transparent);
  });
});

describe('SelectField: the field', () => {
  test('clearable: the button is shown under the mouse', async ({
    openStory,
  }) => {
    const page = await openStory(select('clearable'));
    const field = getField(page);
    const clear = field.locator('button');
    expect(await clear.count()).toBe(0);
    await handleArg(page, 'onValueChange');
    await open(page);
    await choose(page, 'Svelte');
    await leave(page);
    await settle(page);
    expect(await clear.isVisible()).toBe(false);
    await field.hover();
    await checkpoint('select-clear-shown', field);
    expect(await clear.isVisible()).toBe(true);
    await clear.hover();
    await checkpoint('select-clear-hover', field);

    // Shown while the list is open as well.
    await open(page);
    await leave(page);
    await settle(page);
    expect(await clear.isVisible()).toBe(true);
    await getArrow(page).click();
    await waitForPopup(page, 'closed');

    await takeCalls(page);
    await clear.click();
    await page.getByText('Placeholder').waitFor();
    expect(await isOpen(page)).toBe(false);
    expect(await takeCalls(page)).toEqual(['onValueChange(null)']);
  });

  test('input: typing opens nothing else, a choice replaces the text', async ({
    openStory,
  }) => {
    const page = await openStory(select('input'));
    const field = getField(page);
    const input = field.locator('input');
    const placeholder = await getStyle(input, 'color', '::placeholder');
    await input.click();
    await waitForPopup(page, 'open');
    expect(await hasFocus(input)).toBe(true);
    await leave(page);
    await checkpoint('select-input-focus', field);
    expect(await getStyle(input, 'color', '::placeholder')).not.toBe(
      placeholder,
    );
    await page.keyboard.type('rea');
    expect(await input.inputValue()).toBe('rea');
    // Another click on the input keeps the list open.
    await input.click();
    expect(await isOpen(page)).toBe(true);
    await leave(page);
    await checkpoint('select-input-typed', field);

    await choose(page, 'React');
    expect(await input.count()).toBe(0);
    expect(await getText(field)).toBe('React');
    await field.hover();
    await field.locator('button').click();
    await input.waitFor();
    expect(await input.inputValue()).toBe('');
  });

  test('preset: the search icon, a disabled group, a long label', async ({
    openStory,
  }) => {
    const page = await openStory(select('preset'));
    const field = getField(page);
    const popup = getPopup(page);
    const input = field.locator('input');
    const icon = field.locator('svg').first().locator('path').first();
    const idle = await getStyle(icon, 'fill');
    await input.click();
    await waitForPopup(page, 'open');
    await page.keyboard.type('Пресет');
    await leave(page);
    await checkpoint('select-search-typed', field);
    expect(await getStyle(icon, 'fill')).not.toBe(idle);
    const clear = field.locator('button');
    await clear.click();
    expect(await input.inputValue()).toBe('');

    const disabled = popup
      .getByText('Общедоступные пресеты')
      .locator('xpath=../..');
    await disabled.scrollIntoViewIfNeeded();
    await disabled.hover();
    await checkpoint('select-group-disabled', popup);
    expect(await getStyle(disabled, 'cursor')).toBe('not-allowed');
    expect(await getStyle(disabled.locator('xpath=./div[1]'), 'opacity')).toBe(
      '0.5',
    );
    // Open by its `open`, with the text of an empty list.
    const empty = popup.getByText('По вашему запросу пресеты не найдены');
    expect(await empty.isVisible()).toBe(true);

    await popup.getByText('Избранные пресеты').first().click();
    const long = popup.getByText(/^Большой пресет.*\.\.\.$/);
    await long.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('select-long-label', page.locator('body'));
    expect((await tooltip.innerText()).length).toBeGreaterThan(200);
  });

  test('disabled: opens nothing, no hover', async ({ openStory }) => {
    const page = await openStory(select('disabled'));
    const field = getField(page);
    await leave(page);
    const idle = await getStyle(field, 'border-top-color');
    await checkpoint('select-disabled', field);
    expect(await getStyle(field, 'cursor')).toBe('not-allowed');
    await field.click();
    expect(await isOpen(page)).toBe(false);
    expect(await getStyle(field, 'border-top-color')).toBe(idle);
  });

  test('error: a red border with and without the mouse', async ({
    openStory,
  }) => {
    const page = await openStory(select('error'));
    const field = getField(page);
    const text = page.getByText('Error message');
    await leave(page);
    await checkpoint('select-error', field.locator('..'));
    const red = await getStyle(field, 'border-top-color');
    expect(await getStyle(text, 'color')).toBe(red);
    await field.hover();
    await settle(page);
    expect(await getStyle(field, 'border-top-color')).toBe(red);
    await open(page);
    await checkpoint('select-error-open', page.locator('body'));
    expect(await getStyle(field, 'border-top-color')).toBe(red);
  });

  (['loading', 'input-loading'] as const).forEach((story) => {
    test(`${story}: a loader before the arrow`, async ({ openStory }) => {
      const page = await openStory(select(story));
      const field = getField(page);
      expect(await getStyle(field, 'cursor')).toBe('progress');
      expect(await field.locator('svg').count()).toBe(2);
      await checkpoint(`select-${story}`, field);
      await open(page);
      await checkpoint(`select-${story}-open`, field);
      expect(await getStyle(getArrow(page), 'transform')).toBe(turned);
    });
  });

  test('skeleton: no hover', async ({ openStory }) => {
    const page = await openStory(select('skeleton'));
    const field = getField(page);
    await leave(page);
    const idle = await getStyle(field, 'border-top-color');
    await checkpoint('select-skeleton', field.locator('..'));
    await field.hover();
    await settle(page);
    expect(await getStyle(field, 'border-top-color')).toBe(idle);
    expect(await getStyle(field, 'cursor')).toBe('progress');
    await field.click();
    expect(await isOpen(page)).toBe(false);
  });

  test('help: a tooltip in the label, which opens nothing', async ({
    openStory,
  }) => {
    const page = await openStory(select('help'));
    await page.getByRole('button').hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('select-help', page.locator('body'));
    expect(await getText(tooltip)).toBe('Help');
    await page.getByRole('button').click();
    await leave(page);
    await tooltip.waitFor({ state: 'detached' });
    expect(await page.locator('#bothub_portal > [inert]').count()).toBe(1);
  });

  test('shortcut: a button as the field, the list above its corner', async ({
    openStory,
  }) => {
    const page = await openStory(select('shortcut'));
    const button = page.getByRole('button');
    await button.click();
    await waitForPopup(page, 'open');
    await leave(page);
    await checkpoint('select-shortcut', page.locator('body'));
    const popup = getPopup(page);
    const [buttonBox, popupBox] = await Promise.all([
      getBox(button),
      getBox(popup),
    ]);
    expect(popupBox.y + popupBox.height).toBeLessThan(buttonBox.y);
    expect(popupBox.x + popupBox.width).toBeCloseTo(
      buttonBox.x + buttonBox.width,
      0,
    );
    // `contentWidth`, not the width of the button.
    expect(popupBox.width).toBeGreaterThan(200);
    // The part after the list doesn't scroll away.
    const add = popup.getByText('Добавить быстрое действие');
    const { y } = await getBox(add);
    await popup.getByText('Быстрое действие #1', { exact: true }).hover();
    await page.mouse.wheel(0, 5000);
    await settle(page);
    expect((await getBox(add)).y).toBe(y);
    await checkpoint('select-shortcut-scrolled', popup);
    await add.click();
    await waitForPopup(page, 'closed');
  });

  test('args: `fullWidth`, `blur` and `selectedColor`', async ({
    openStory,
  }) => {
    const page = await openStory(select('basic'));
    const field = getField(page);
    const { width } = await getBox(field);
    const solid = await getBackground(field);
    await setArgs(page, {
      fullWidth: true,
      blur: true,
      selectedColor: 'rgb(0, 128, 0)',
    });
    await settle(page);
    expect((await getBox(field)).width).toBeGreaterThan(width * 2);
    expect(await getBackground(field)).not.toBe(solid);
    await open(page);
    await choose(page, 'Vue');
    await open(page);
    await leave(page);
    await checkpoint('select-args', page.locator('body'));
    expect(await getBackground(getOption(page, 'Vue'))).toBe('rgb(0, 128, 0)');
    expect((await getBox(getPopup(page))).width).toBeCloseTo(
      (await getBox(field)).width,
      0,
    );
  });

  test('`disablePortal`: the list is next to the field in the DOM', async ({
    openStory,
  }) => {
    const page = await openStory(select('basic'));
    await setArgs(page, { disablePortal: true });
    const field = getField(page);
    const list = field.locator('xpath=following-sibling::div/div');
    await getArrow(page).click();
    await page
      .locator('#storybook-root > div > div:not([inert])')
      .nth(1)
      .waitFor({ state: 'attached' });
    await leave(page);
    await checkpoint('select-no-portal', page.locator('body'));
    expect(await page.locator('#bothub_portal > div').count()).toBe(0);
    const [fieldBox, listBox] = await Promise.all([
      getBox(field),
      getBox(list),
    ]);
    expect(listBox.x).toBeCloseTo(fieldBox.x, 0);
    expect(listBox.y).toBeGreaterThan(fieldBox.y + fieldBox.height);
    await list.getByText('Vue').click();
    await settle(page);
    expect(await getText(field)).toBe('Vue');
  });

  test('light theme: an open list', async ({ openStory }) => {
    const page = await openStory(select('basic'), { theme: 'light' });
    await checkpoint('select-light', getField(page));
    await open(page);
    await choose(page, 'Vue');
    await open(page);
    await getOption(page, 'React').hover();
    await checkpoint('select-light-open', page.locator('body'));
    const [selected, hovered] = [
      await getBackground(getOption(page, 'Vue')),
      await getBackground(getOption(page, 'React')),
    ];
    expect(new Set([selected, hovered, transparent]).size).toBe(3);
  });
});

describe('SelectField: search, tabs, groups', () => {
  test('empty: a text instead of the options', async ({ openStory }) => {
    const page = await openStory(select('empty'));
    await open(page);
    const text = page.getByText('По вашему запросу ничего не найдено');
    await text.click();
    await checkpoint('select-empty', page.locator('body'));
    expect(await isOpen(page)).toBe(true);
    expect(await getStyle(text, 'text-align')).toBe('center');
  });

  test('search: filters the options and the groups', async ({ openStory }) => {
    // With `onSearch`, an implicit action, the parent would filter them.
    const page = await openStory(select('with-search'), {
      args: 'onSearch:!undefined',
    });
    await open(page);
    const popup = getPopup(page);
    const search = popup.getByPlaceholder('Поиск...');
    const getLabels = async () => {
      await settle(page);
      // The texts of the options, without the field of the search.
      return (await popup.innerText()).split('\n').filter((line) => line);
    };
    expect(await getLabels()).toEqual(['ChatGPT', 'Midjourney', 'DALL-E']);
    await search.click();
    await checkpoint('select-search-focus', popup);
    expect(await isOpen(page)).toBe(true);

    await page.keyboard.type('dall');
    expect(await getLabels()).toEqual(['DALL-E']);
    await checkpoint('select-search-found', popup);
    // A group is found by its options.
    await search.fill('4o');
    expect(await getLabels()).toEqual(['ChatGPT']);
    await popup.getByText('ChatGPT').click();
    expect(await getLabels()).toEqual(['ChatGPT', 'gpt-4o', 'gpt-4o-mini']);
    await checkpoint('select-search-group', popup);
    await search.fill('nothing');
    expect(await getLabels()).toEqual([]);
    await checkpoint('select-search-nothing', popup);

    await search.fill('');
    await popup.getByText('Midjourney').click();
    await waitForPopup(page, 'closed');
    expect(await getText(getField(page))).toBe('Midjourney');
  });

  test('search: the height of the list fits the screen', async ({
    openStory,
  }) => {
    const page = await openStory(select('with-search'));
    await open(page);
    const { height } = await getBox(getPopup(page));
    expect(height).toBeGreaterThan(240);
    await getArrow(page).click();
    await waitForPopup(page, 'closed');

    await page.setViewportSize({ width: 1280, height: 450 });
    await open(page);
    await leave(page);
    await checkpoint('select-height-limited', page.locator('body'));
    const limited = await getBox(getPopup(page));
    expect(limited.height).toBeLessThan(height);
    expect(limited.y).toBeGreaterThan(0);
  });

  test('tabs: over the options, a click makes one active', async ({
    openStory,
  }) => {
    const page = await openStory(select('with-tabs'));
    // The story shows an alert; Playwright dismisses it.
    await open(page);
    await leave(page);
    await checkpoint('select-tabs', page.locator('body'));
    const popup = getPopup(page);
    const getTab = (name: string) => popup.getByRole('button', { name });
    const [fieldBox, popupBox] = await Promise.all([
      getBox(getField(page)),
      getBox(popup),
    ]);
    // `contentWidth`, wider than the field.
    expect(popupBox.width).toBeGreaterThan(fieldBox.width + 50);
    expect(await getTab('Код').getAttribute('aria-pressed')).toBe('true');

    await getTab('Изображение').click();
    await settle(page);
    expect(await isOpen(page)).toBe(true);
    expect(await getTab('Изображение').getAttribute('aria-pressed')).toBe(
      'true',
    );
    expect(await getTab('Код').getAttribute('aria-pressed')).toBe('false');
    await leave(page);
    await checkpoint('select-tabs-changed', popup);

    // The tabs don't scroll with the options.
    const { y } = await getBox(getTab('Изображение'));
    await getOption(page, 'Svelte').hover();
    await page.mouse.wheel(0, 100);
    await settle(page);
    expect((await getBox(getTab('Изображение'))).y).toBe(y);
  });

  test('checkbox group: opens, toggles, counts, shows more', async ({
    openStory,
  }) => {
    const page = await openStory(select('checkbox-group'));
    await handleArg(page, 'onOptionClick');
    await handleArg(page, 'onGroupCheckboxClick');
    await open(page);
    const popup = getPopup(page);
    const head = popup.getByText('ChatGPT').locator('xpath=../../..');
    await leave(page);
    await checkpoint('group-closed', popup);
    expect(await getBackground(head)).toBe(transparent);
    await head.hover();
    await checkpoint('group-hover', popup);
    expect(await getBackground(head)).not.toBe(transparent);
    await popup.getByText('ChatGPT').click();
    await getOption(page, 'o3-mini').waitFor();
    await leave(page);
    await checkpoint('group-open', popup);
    expect(await getStyle(head.locator('svg').nth(1), 'transform')).toBe(
      turned,
    );

    await getOption(page, 'o3-mini').click();
    expect(await takeCalls(page)).toEqual(['onOptionClick']);
    // The checkbox of the head doesn't close the group.
    await head.locator('label').click();
    expect((await takeCalls(page))[0]).toBe('onGroupCheckboxClick');
    expect(await isOpen(page)).toBe(true);
    expect(await getOption(page, 'o3-mini').isVisible()).toBe(true);

    // The parent keeps the state: two of seven are selected.
    const getData = (selected: number) => [
      {
        id: 'group',
        type: 'checkbox-group',
        label: 'Группа',
        selected: selected === 7,
        data: Array.from({ length: 7 }, (_, index) => ({
          type: 'checkbox',
          label: `Пункт ${index + 1}`,
          selected: index < selected,
        })),
      },
    ];
    await setArgs(page, { data: getData(2) });
    const group = popup.getByText('Группа', { exact: true });
    await group.waitFor();
    expect(await getText(group.locator('..'))).toBe('Группа (2)');
    await group.click();
    await getOption(page, 'Пункт 5').waitFor();
    expect(await getOption(page, 'Пункт 6').count()).toBe(0);
    const more = popup.getByText('Показать');
    await more.scrollIntoViewIfNeeded();
    await leave(page);
    await checkpoint('group-more', popup);
    await more.click();
    await getOption(page, 'Пункт 7').waitFor();
    const less = popup.getByText('Скрыть');
    await less.scrollIntoViewIfNeeded();
    await leave(page);
    await checkpoint('group-all', popup);
    await less.click();
    await getOption(page, 'Пункт 7').waitFor({ state: 'detached' });

    await setArgs(page, { data: getData(7) });
    await popup.getByText('(все)').waitFor();
    await leave(page);
    await checkpoint('group-all-selected', popup);
    expect(await popup.locator('input:checked').count()).toBe(6);
  });

  test('`resetStyleState`: closes the groups', async ({ openStory }) => {
    const page = await openStory(select('reset-style-state'));
    await open(page);
    const popup = getPopup(page);
    await popup.getByText('ChatGPT').click();
    await getOption(page, 'gpt-4o').waitFor();
    await getArrow(page).click();
    await waitForPopup(page, 'closed');
    // Kept while nothing asks to reset it.
    await open(page);
    expect(await getOption(page, 'gpt-4o').count()).toBe(1);
    await getArrow(page).click();
    await waitForPopup(page, 'closed');
    await page.getByRole('button', { name: /^Reset/ }).click();
    await open(page);
    expect(await getOption(page, 'gpt-4o').count()).toBe(0);
  });
});

describe('LangSwitcher', () => {
  /** At the left edge of the page the panel is out of the screen. */
  const openCentered = async (openStory: OpenStory) => {
    const page = await openStory('ui-components-langswitcher--basic');
    await page.evaluate(() => {
      document.querySelector<HTMLElement>('#storybook-root')!.style.margin =
        '16px 400px';
    });
    return page;
  };
  const getParts = (page: Page) => {
    const button = page.locator('#storybook-root').getByRole('button').first();
    return {
      button,
      panel: button.locator('xpath=following-sibling::*'),
      // Not the whole word: its last letter is two characters in the story.
      language: page.getByText(/^Русски/).first(),
    };
  };
  const openPanel = async (page: Page) => {
    const { button, panel } = getParts(page);
    await button.click();
    await panel.waitFor();
    await settle(page);
  };
  /** The open list of one of the two selects. */
  const getList = (page: Page) =>
    page.locator('#bothub_portal > div:not([inert]) > div');

  test('a click opens the panel, closed by a click outside', async ({
    openStory,
  }) => {
    const page = await openCentered(openStory);
    const { button, panel } = getParts(page);
    const arrow = button.locator('svg').last();
    await leave(page);
    await checkpoint('lang-idle', button);
    await button.hover();
    await checkpoint('lang-hover', button);
    expect(await panel.count()).toBe(0);
    await openPanel(page);
    await leave(page);
    await checkpoint('lang-open', page.locator('body'));
    const [buttonBox, panelBox] = await Promise.all([
      getBox(button),
      getBox(panel),
    ]);
    expect(panelBox.y).toBeGreaterThan(buttonBox.y + buttonBox.height);
    expect(panelBox.x + panelBox.width).toBeCloseTo(
      buttonBox.x + buttonBox.width,
      0,
    );
    expect(await getStyle(arrow, 'transform')).toBe(turned);

    // A click inside doesn't close it.
    await page.getByText('Регион:').click();
    await settle(page);
    expect(await panel.isVisible()).toBe(true);
    await page.mouse.click(1100, 700);
    await panel.waitFor({ state: 'detached' });
    await openPanel(page);
    await button.click();
    await panel.waitFor({ state: 'detached' });
  });

  test('the lists of the languages and of the regions', async ({
    openStory,
  }) => {
    const page = await openCentered(openStory);
    await handleArg(page, 'onChange', {
      lang: { label: 'Язык:', value: 'EN' },
    });
    const { button, panel, language } = getParts(page);
    await openPanel(page);
    await language.click();
    const list = getList(page);
    await list.waitFor();
    await list.getByText('English').hover();
    await checkpoint('lang-list', page.locator('body'));
    const [fieldBox, listBox] = await Promise.all([
      getBox(language),
      getBox(list),
    ]);
    expect(listBox.y).toBeGreaterThan(fieldBox.y + fieldBox.height);
    // All of the options, without a scroll.
    expect(
      await list
        .locator('[data-index]')
        .last()
        .evaluate(
          (node) =>
            node.getBoundingClientRect().bottom <
            node.closest('#bothub_portal > div > div')!.getBoundingClientRect()
              .bottom,
        ),
    ).toBe(true);

    await list.getByText('English').click();
    await expect.poll(() => getText(button)).toBe('/ EN');
    expect(await takeCalls(page)).toEqual(['onChange']);
    // The list is in the portal, so the click is one outside of the panel.
    await panel.waitFor({ state: 'detached' });

    await openPanel(page);
    await page.getByText('Россия', { exact: true }).first().click();
    await list.waitFor();
    await leave(page);
    await checkpoint('lang-regions', page.locator('body'));
    expect(await list.getByText('Казахстан').isVisible()).toBe(true);
  });
});

describe('BadgeSelectDropdown', () => {
  (['primary', 'secondary'] as const).forEach((variant) => {
    test(`${variant}: a centered list, a choice changes the badge`, async ({
      openStory,
    }) => {
      const page = await openStory(
        `ui-components-badgeselectdropdown--${variant}`,
      );
      const badge = page.getByRole('button');
      const arrow = badge.locator('svg');
      const popup = getPopup(page);
      await leave(page);
      const idle = await getBackground(badge);
      await checkpoint(`badge-select-${variant}`, badge);
      await badge.click();
      await waitForPopup(page, 'open');
      await leave(page);
      await checkpoint(`badge-select-${variant}-open`, page.locator('body'));
      expect(await getBackground(badge)).not.toBe(idle);
      expect(await getStyle(arrow, 'transform')).toBe(turned);
      const [badgeBox, popupBox] = await Promise.all([
        getBox(badge),
        getBox(popup),
      ]);
      expect(popupBox.y).toBeGreaterThan(badgeBox.y + badgeBox.height);

      const option = getOption(page, 'Model 2');
      await option.hover();
      await checkpoint(`badge-select-${variant}-hover`, popup);
      expect(await getBackground(option)).not.toBe(transparent);
      await choose(page, 'Model 2');
      expect(await getText(badge)).toBe('Model 2');
      expect(await getBackground(badge)).toBe(idle);
      // Narrower with the shorter label.
      expect((await getBox(badge)).width).toBeLessThan(badgeBox.width);

      await badge.click();
      await waitForPopup(page, 'open');
      await leave(page);
      await checkpoint(`badge-select-${variant}-again`, page.locator('body'));
      await page.mouse.click(900, 700);
      await waitForPopup(page, 'closed');
      expect(await getText(badge)).toBe('Model 2');
    });
  });
});
