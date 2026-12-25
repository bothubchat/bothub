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
} from './harness';

const transparent = 'rgba(0, 0, 0, 0)';

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

describe('Datepicker', () => {
  // June 2025 starts on a Sunday, as a week of the calendar does.
  const now = '2025-06-15T12:00:00';
  const getParts = (page: Page) => {
    const save = page.getByRole('button', { name: 'Save' });
    const calendar = save.locator('xpath=../..');
    return {
      field: page.getByRole('textbox'),
      calendar,
      title: calendar.locator('xpath=./div[1]/span'),
      previous: calendar.getByRole('button').first(),
      next: calendar.getByRole('button').nth(1),
      save,
      close: page.getByRole('button', { name: 'Close' }),
    };
  };
  /** A day of the shown month: not the same number of the next one. */
  const getDay = (page: Page, day: number) =>
    getParts(page)
      .calendar.getByRole('button', { name: String(day), exact: true })
      .first();
  const open = async (page: Page) => {
    const { field, calendar } = getParts(page);
    await field.click();
    await calendar.waitFor();
    await settle(page);
  };
  const getCorners = (locator: Locator) =>
    getStyles(locator, [
      'border-top-left-radius',
      'border-top-right-radius',
      'border-bottom-right-radius',
      'border-bottom-left-radius',
    ]).then((radii) =>
      Object.values(radii).map((radius) => parseFloat(radius) > 0),
    );

  test('opens under the field, the arrows switch the month', async ({
    openStory,
  }) => {
    const page = await openStory(
      'ui-components-datepicker--single-datepicker',
      { now },
    );
    const { field, calendar, title, previous, next } = getParts(page);
    expect(await calendar.count()).toBe(0);
    await open(page);
    await leave(page);
    await checkpoint('date-open', page.locator('body'));
    const [fieldBox, calendarBox] = await Promise.all([
      getBox(field),
      getBox(calendar),
    ]);
    expect(calendarBox.y).toBeGreaterThan(fieldBox.y + fieldBox.height);
    expect(getCenter(calendarBox).x).toBeCloseTo(getCenter(fieldBox).x, -1);
    expect(await getText(title)).toBe('June 2025');
    // The first day and the last one, of the next month, dimmed.
    const days = calendar.locator('button[tabindex="-1"]');
    expect(await getText(days.first())).toBe('1');
    const text = days.first().locator('span');
    const outside = days.last().locator('span');
    expect(await getStyle(outside, 'color')).not.toBe(
      await getStyle(text, 'color'),
    );

    expect(await getStyle(next, 'opacity')).toBe('1');
    await next.hover();
    await checkpoint('date-arrow-hover', calendar);
    expect(await getStyle(next, 'opacity')).toBe('0.6');
    await next.click();
    expect(await getText(title)).toBe('July 2025');
    await previous.click();
    await previous.click();
    expect(await getText(title)).toBe('May 2025');
    await leave(page);
    await checkpoint('date-previous-month', calendar);
  });

  test('single: hover, selection, saving', async ({ openStory }) => {
    const page = await openStory(
      'ui-components-datepicker--single-datepicker',
      { now },
    );
    const { field, calendar, save, close } = getParts(page);
    await open(page);
    const day = getDay(page, 12);
    expect(await getBackground(day)).toBe(transparent);
    await day.hover();
    await checkpoint('date-day-hover', calendar);
    const hovered = await getBackground(day);
    expect(hovered).not.toBe(transparent);

    await day.click();
    await checkpoint('date-day-selected-hover', calendar);
    const lit = await getBackground(day);
    await leave(page);
    await checkpoint('date-day-selected', calendar);
    const selected = await getBackground(day);
    expect(new Set([transparent, hovered, lit, selected]).size).toBe(4);
    expect(await getCorners(day)).toEqual([true, true, true, true]);
    // Only one.
    await getDay(page, 20).click();
    await leave(page);
    expect(await getBackground(day)).toBe(transparent);
    expect(await getBackground(getDay(page, 20))).toBe(selected);
    // A second click clears it.
    await getDay(page, 20).click();
    await leave(page);
    expect(await getBackground(getDay(page, 20))).toBe(transparent);

    await day.click();
    await save.click();
    await calendar.waitFor({ state: 'detached' });
    expect(await field.inputValue()).toBe('Thursday, June 12, 2025');

    // It opens with the saved day; `Close` forgets the new one.
    await open(page);
    await leave(page);
    expect(await getBackground(day)).toBe(selected);
    await getDay(page, 25).click();
    await close.click();
    await calendar.waitFor({ state: 'detached' });
    expect(await field.inputValue()).toBe('Thursday, June 12, 2025');
    await open(page);
    await leave(page);
    expect(await getBackground(day)).toBe(selected);
    await page.mouse.click(900, 600);
    await calendar.waitFor({ state: 'detached' });
  });

  test('range: the days between are lit, square corners', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-datepicker--range-datepicker', {
      now,
    });
    const { field, calendar, title, save } = getParts(page);
    await open(page);
    expect(await getText(title)).toBe('июнь 2025');
    await getDay(page, 10).click();
    await leave(page);
    await checkpoint('range-start', calendar);
    const selected = await getBackground(getDay(page, 10));
    expect(await getCorners(getDay(page, 10))).toEqual([
      true,
      true,
      true,
      true,
    ]);
    const getBackgrounds = async () => {
      const looks: string[] = [];
      for (const day of [9, 10, 11, 12, 13, 14, 15]) {
        looks.push(await getBackground(getDay(page, day)));
      }
      return looks;
    };

    // The range follows the mouse before its end is chosen.
    await getDay(page, 14).hover();
    await checkpoint('range-hover', calendar);
    const [, , between, , , hovered] = await getBackgrounds();
    expect(between).not.toBe(transparent);
    expect(await getBackgrounds()).toEqual([
      transparent,
      selected,
      between,
      between,
      between,
      hovered,
      transparent,
    ]);
    expect(await getCorners(getDay(page, 10))).toEqual([
      true,
      false,
      false,
      true,
    ]);
    await leave(page);
    expect((await getBackgrounds())[2]).toBe(transparent);

    await getDay(page, 14).click();
    await leave(page);
    await checkpoint('range-selected', calendar);
    expect(await getBackgrounds()).toEqual([
      transparent,
      selected,
      between,
      between,
      between,
      selected,
      transparent,
    ]);
    expect(await getCorners(getDay(page, 12))).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(await getCorners(getDay(page, 14))).toEqual([
      false,
      true,
      true,
      false,
    ]);
    await save.click();
    await calendar.waitFor({ state: 'detached' });
    expect(await field.inputValue()).toBe(
      'Tuesday, June 10, 2025 - Saturday, June 14, 2025',
    );

    // A click in a full range starts another one.
    await open(page);
    await getDay(page, 12).click();
    await leave(page);
    expect(await getBackgrounds()).toEqual([
      transparent,
      transparent,
      transparent,
      selected,
      transparent,
      transparent,
      transparent,
    ]);
  });

  test('range over two weeks and into the next month, light theme', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-datepicker--range-datepicker', {
      now,
      theme: 'light',
    });
    const { calendar, next, title } = getParts(page);
    await open(page);
    await getDay(page, 25).click();
    await next.click();
    expect(await getText(title)).toBe('июль 2025');
    await getDay(page, 9).click();
    await leave(page);
    await checkpoint('range-month-end', calendar);
    // The first days of the grid are the last ones of June.
    const days = calendar.locator('button[tabindex="-1"]');
    expect(await getBackground(days.first())).not.toBe(transparent);
    expect(await getBackground(getDay(page, 10))).toBe(transparent);
  });
});

describe('ColorPicker', () => {
  const getParts = (page: Page) => {
    const button = page.locator('#storybook-root button');
    const input = page.getByRole('textbox');
    const menu = input.locator('xpath=ancestor::div[parent::body]');
    return {
      button,
      menu,
      input,
      // Under the header: the area and the line of the hues.
      area: menu.locator('xpath=./div[2]'),
      hue: menu.locator('xpath=./div[3]'),
      close: menu.getByRole('button'),
    };
  };
  const open = async (page: Page) => {
    const { button, menu } = getParts(page);
    await button.click();
    await menu.waitFor();
    await settle(page);
  };
  const id = 'components-colorpicker--basic';

  test('opens next to the button, closes in every way', async ({
    openStory,
  }) => {
    const page = await openStory(id);
    const { button, menu, close } = getParts(page);
    const hex = button.locator('span');
    const idle = await getStyle(hex, 'border-top-color');
    await checkpoint('color-idle', button);
    await open(page);
    await leave(page);
    await checkpoint('color-open', page.locator('body'));
    expect(await getStyle(hex, 'border-top-color')).not.toBe(idle);
    const [buttonBox, menuBox] = await Promise.all([
      getBox(button),
      getBox(menu),
    ]);
    expect(menuBox.x).toBeGreaterThan(buttonBox.x + buttonBox.width);
    expect(menuBox.y + menuBox.height).toBeCloseTo(
      buttonBox.y + buttonBox.height,
      0,
    );

    await close.hover();
    await checkpoint('color-close-hover', menu);
    await close.click();
    await menu.waitFor({ state: 'detached' });
    await open(page);
    await page.mouse.click(900, 300);
    await menu.waitFor({ state: 'detached' });
    await open(page);
    await button.click();
    await menu.waitFor({ state: 'detached' });
    expect(await getStyle(hex, 'border-top-color')).toBe(idle);
  });

  test('a color picked in the area and by a hue', async ({ openStory }) => {
    const page = await openStory(id);
    await handleArg(page, 'onChange', 'color');
    const { button, menu, input, area, hue } = getParts(page);
    const preview = button.locator('div');
    const getMark = async (parent: Locator) =>
      getCenter(await getBox(parent.locator('svg')));
    await open(page);
    const areaBox = await getBox(area);
    // From the middle past the right top corner, which is the hue itself.
    const middle = getCenter(areaBox);
    await page.mouse.move(middle.x, middle.y);
    await page.mouse.down();
    await expect.poll(() => input.inputValue()).not.toBe('#FFFFFF');
    await checkpoint('color-dragged', menu);
    await page.mouse.move(areaBox.x + areaBox.width + 4, areaBox.y - 4, {
      steps: 4,
    });
    await page.mouse.up();
    await expect.poll(() => input.inputValue()).toBe('#FF0000');
    await leave(page);
    await checkpoint('color-red', page.locator('body'));
    expect(await getText(button)).toBe('#FF0000');
    expect(await getStyle(preview, 'background-color')).toBe('rgb(255, 0, 0)');
    const mark = await getMark(area);
    expect(mark.x).toBeCloseTo(areaBox.x + areaBox.width, 0);
    expect(mark.y).toBeCloseTo(areaBox.y, 0);

    const hueBox = await getBox(hue);
    await page.mouse.click(
      hueBox.x + hueBox.width / 3,
      hueBox.y + hueBox.height / 2,
    );
    await expect.poll(() => input.inputValue()).toBe('#00FF00');
    await leave(page);
    await checkpoint('color-green', menu);
    expect((await getMark(hue)).x).toBeCloseTo(hueBox.x + hueBox.width / 3, 0);
    expect(await getStyle(area, 'background-image')).toContain(
      'rgb(0, 255, 0)',
    );
  });

  test('a drag stops at the edges of the area and ends', async ({
    openStory,
  }) => {
    const page = await openStory(id);
    await handleArg(page, 'onChange', 'color');
    const { menu, input, area } = getParts(page);
    await open(page);
    const box = await getBox(area);
    const { x, y } = getCenter(box);
    await page.mouse.move(x, y);
    await page.mouse.down();
    // Not out of the menu: a button released there is a click outside.
    await page.mouse.move(box.x + box.width + 4, box.y + box.height + 10, {
      steps: 4,
    });
    await page.mouse.up();
    await expect.poll(() => input.inputValue()).toBe('#000000');
    await settle(page);
    const mark = getCenter(await getBox(area.locator('svg')));
    expect(mark.x).toBeCloseTo(box.x + box.width, 0);
    expect(mark.y).toBeCloseTo(box.y + box.height, 0);
    // The mouse is free after the drag.
    await page.mouse.move(x, y);
    await settle(page);
    expect(await input.inputValue()).toBe('#000000');
    await checkpoint('color-black', menu);
  });

  test('a typed hex value, only of hex digits', async ({ openStory }) => {
    const page = await openStory(id);
    await handleArg(page, 'onChange', 'color');
    const { button, menu, input } = getParts(page);
    await open(page);
    await input.click();
    // The focus clears it for the new one.
    expect(await input.inputValue()).toBe('#');
    // The click may leave the cursor before the `#`.
    await page.keyboard.press('End');
    await page.keyboard.type('1czz64');
    expect(await input.inputValue()).toBe('#1C64');
    await checkpoint('color-typing', menu);
    expect(await getText(button)).toBe('#FFFFFF');
    await page.keyboard.type('f29');
    expect(await input.inputValue()).toBe('#1C64F2');
    await expect.poll(() => getText(button)).toBe('#1C64F2');
    expect(await takeCalls(page)).toEqual(['onChange(#1C64F2)']);
    await leave(page);
    await checkpoint('color-typed', page.locator('body'));
    expect(
      await getStyle(
        input.locator('xpath=ancestor::label/../following-sibling::div'),
        'background-color',
      ),
    ).toBe('rgb(28, 100, 242)');
  });

  test('light theme', async ({ openStory }) => {
    const page = await openStory(id, { theme: 'light' });
    const { button } = getParts(page);
    await open(page);
    await leave(page);
    await checkpoint('color-light', page.locator('body'));
    expect(await getText(button)).toBe('#FFFFFF');
  });
});

describe('Slider', () => {
  const getParts = (page: Page) => {
    const root = page.locator('#storybook-root > *').first();
    return {
      root,
      left: root.locator('xpath=./div[1]'),
      list: root.locator('xpath=./div[2]'),
      right: root.locator('xpath=./div[3]'),
    };
  };
  const getScroll = (list: Locator) =>
    list.evaluate(({ scrollLeft, scrollWidth, clientWidth }) => ({
      left: scrollLeft,
      max: scrollWidth - clientWidth,
    }));
  const getArrows = async (page: Page) => {
    await settle(page);
    const { left, right } = getParts(page);
    return [await getStyle(left, 'opacity'), await getStyle(right, 'opacity')];
  };

  (['medium', 'small'] as const).forEach((size) => {
    test(`${size} arrows: a click scrolls to the next slide`, async ({
      openStory,
    }) => {
      const page = await openStory(
        `ui-components-slider--slider-with-${size}-arrows`,
      );
      const { root, left, list, right } = getParts(page);
      await leave(page);
      await checkpoint(`slider-${size}-start`, root);
      expect(await getArrows(page)).toEqual(['0', '1']);
      expect(await left.locator('button').isDisabled()).toBe(true);
      const rightIcon = right.locator('svg');
      const { width } = await getBox(rightIcon);
      expect(width).toBeCloseTo(size === 'medium' ? 20 : 15, 0);

      await rightIcon.click();
      await expect
        .poll(async () => (await getScroll(list)).left)
        .toBeGreaterThan(200);
      await leave(page);
      await checkpoint(`slider-${size}-middle`, root);
      expect(await getArrows(page)).toEqual(['1', '1']);
      // The slide that was cut is in the middle.
      const third = list.locator('xpath=./*[3]');
      expect(getCenter(await getBox(third)).x).toBeCloseTo(
        getCenter(await getBox(list)).x,
        0,
      );

      // One slide at a time: the second one to the middle, then the first.
      const { left: middle } = await getScroll(list);
      await left.locator('svg').click();
      await expect
        .poll(async () => (await getScroll(list)).left)
        .toBeLessThan(middle);
      await settle(page);
      expect((await getScroll(list)).left).toBeGreaterThan(0);
      await left.locator('svg').click();
      await expect.poll(async () => (await getScroll(list)).left).toBe(0);
      expect(await getArrows(page)).toEqual(['0', '1']);
    });
  });

  test('the wheel scrolls it, an arrow is hidden at its end', async ({
    openStory,
  }) => {
    const page = await openStory(
      'ui-components-slider--slider-with-medium-arrows',
    );
    const { root, list, right } = getParts(page);
    const { x, y } = getCenter(await getBox(list));
    await page.mouse.move(x, y);
    await page.mouse.wheel(150, 0);
    expect(await getArrows(page)).toEqual(['1', '1']);
    expect((await getScroll(list)).left).toBe(150);
    await page.mouse.wheel(10_000, 0);
    expect(await getArrows(page)).toEqual(['1', '0']);
    const { left, max } = await getScroll(list);
    expect(max - left).toBeLessThan(1);
    expect(await right.locator('button').isDisabled()).toBe(true);
    // No scrollbar.
    expect(
      await list.evaluate(
        (node: HTMLElement) => node.offsetHeight - node.clientHeight,
      ),
    ).toBe(0);
    await leave(page);
    await checkpoint('slider-end', root);
  });

  test('light theme: gray arrows', async ({ openStory }) => {
    const getStroke = async (theme: 'dark' | 'light') => {
      const page = await openStory(
        'ui-components-slider--slider-with-small-arrows',
        { theme },
      );
      const { root, right } = getParts(page);
      await leave(page);
      if (theme === 'light') {
        await checkpoint('slider-light', root);
      }
      return getStyle(right.locator('path'), 'stroke');
    };
    expect(await getStroke('light')).not.toBe(await getStroke('dark'));
  });
});

describe('RangeSettings', () => {
  const getHandle = (page: Page) => page.getByRole('slider');
  const getRoot = (page: Page) => getHandle(page).locator('..');
  const getValue = async (page: Page) =>
    Number(await getHandle(page).getAttribute('aria-valuenow'));
  /** The handle is at its value, the filled part ends under it. */
  const expectPlaced = async (page: Page) => {
    await settle(page);
    const handle = getHandle(page);
    const [min, max] = await Promise.all(
      ['aria-valuemin', 'aria-valuemax'].map(async (name) =>
        Number(await handle.getAttribute(name)),
      ),
    );
    const share = ((await getValue(page)) - min) / (max - min);
    const root = getRoot(page);
    const [rootBox, handleBox, trackBox] = await Promise.all([
      getBox(root),
      getBox(handle),
      getBox(root.locator('xpath=./div[2]')),
    ]);
    const x = rootBox.x + rootBox.width * share;
    expect(getCenter(handleBox).x).toBeCloseTo(x, 0);
    expect(trackBox.x + trackBox.width).toBeCloseTo(x, 0);
    expect(getCenter(handleBox).y).toBeCloseTo(getCenter(rootBox).y, 0);
  };
  const id = 'ui-components-rangesettings--controlled';

  test('keys: arrows, Home and End', async ({ openStory }) => {
    const page = await openStory(id);
    const root = getRoot(page);
    await checkpoint('range-settings', root);
    await expectPlaced(page);
    expect(await getValue(page)).toBe(42);
    await page.keyboard.press('Tab');
    expect(await hasFocus(getHandle(page))).toBe(true);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    expect(await getValue(page)).toBe(44);
    await page.keyboard.press('ArrowLeft');
    expect(await getValue(page)).toBe(43);
    await expectPlaced(page);
    await checkpoint('range-settings-focus', root);
    await page.keyboard.press('Home');
    expect(await getValue(page)).toBe(0);
    await checkpoint('range-settings-min', root);
    await page.keyboard.press('End');
    expect(await getValue(page)).toBe(100);
    await expectPlaced(page);
    await checkpoint('range-settings-max', root);
  });

  test('a click on the line and a drag', async ({ openStory }) => {
    const page = await openStory(id);
    const root = getRoot(page);
    const box = await getBox(root);
    const { y } = getCenter(box);
    const at = (share: number) => box.x + box.width * share;
    await page.mouse.move(at(0.75), y);
    expect(await getStyle(getHandle(page), 'cursor')).toBe('pointer');
    await page.mouse.click(at(0.75), y);
    expect(await getValue(page)).toBe(75);
    await expectPlaced(page);
    await checkpoint('range-settings-clicked', root);

    await page.mouse.move(at(0.75), y);
    await page.mouse.down();
    await page.mouse.move(at(0.2), y, { steps: 5 });
    expect(await getValue(page)).toBe(20);
    await expectPlaced(page);
    await checkpoint('range-settings-dragged', root);
    // Past the end, and away from the line.
    await page.mouse.move(at(1) + 20, y + 100, { steps: 3 });
    expect(await getValue(page)).toBe(100);
    await page.mouse.up();
    await page.mouse.move(at(0.5), y);
    await settle(page);
    expect(await getValue(page)).toBe(100);
  });

  test('disabled: nothing moves it', async ({ openStory }) => {
    const page = await openStory('ui-components-rangesettings--disabled');
    const root = getRoot(page);
    const handle = getHandle(page);
    await checkpoint('range-settings-disabled', root);
    const box = await getBox(root);
    await page.mouse.click(box.x + box.width * 0.8, getCenter(box).y);
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    expect(await getValue(page)).toBe(35);
    await expectPlaced(page);
    expect(await getStyle(handle, 'cursor')).toBe('not-allowed');
    const track = root.locator('xpath=./div[2]');
    expect(await getStyle(track, 'background-image')).toBe('none');
    await setArgs(page, { disabled: false });
    await settle(page);
    expect(await getStyle(track, 'background-image')).toContain('gradient');
    expect(await getStyle(handle, 'cursor')).toBe('pointer');
  });

  test('a formatted value in the handle', async ({ openStory }) => {
    const page = await openStory(
      'ui-components-rangesettings--formatted-value',
    );
    const handle = getHandle(page);
    expect(await getStyle(handle, 'content', '::before')).toBe('"45%"');
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    await settle(page);
    expect(await getStyle(handle, 'content', '::before')).toBe('"46%"');
    await checkpoint('range-settings-formatted', getRoot(page));
  });
});
