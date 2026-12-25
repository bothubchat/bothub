import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getStyle,
  getStyles,
  hasFocus,
  leave,
  settle,
  test,
} from './harness';

// The box or the circle drawn for the input is the element next to it.
const getMark = (input: Locator) =>
  input.locator('xpath=following-sibling::*[1]');

/** Clicks without Playwright's wait for an enabled element. */
const forceClick = (locator: Locator) => locator.click({ force: true });

describe('Checkbox', () => {
  const label = 'Отправлять автоматически';
  const getParts = (page: Page) => {
    const input = page.getByRole('checkbox');
    const box = getMark(input);
    return { input, box, icon: box.locator('svg') };
  };
  const getLook = async (page: Page) => {
    await settle(page);
    const { box, icon } = getParts(page);
    return {
      icon: await getStyle(icon, 'visibility'),
      ...(await getStyles(box, ['background-color', 'border-top-color'])),
    };
  };

  test('click on the box and on the label toggles it', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-checkbox--basic');
    const { input, box } = getParts(page);
    const root = page.locator('label');
    const unchecked = await getLook(page);
    expect(await input.isChecked()).toBe(false);
    expect(unchecked.icon).toBe('hidden');
    await checkpoint('checkbox-unchecked', root);

    await box.hover();
    await checkpoint('checkbox-unchecked-hover', root);
    expect((await getLook(page))['border-top-color']).not.toBe(
      unchecked['border-top-color'],
    );

    await box.click();
    expect(await input.isChecked()).toBe(true);
    await checkpoint('checkbox-checked-hover', root);
    await leave(page);
    const checked = await getLook(page);
    expect(checked.icon).toBe('visible');
    expect(checked['background-color']).not.toBe(unchecked['background-color']);
    await checkpoint('checkbox-checked', root);

    await page.getByText(label).click();
    expect(await input.isChecked()).toBe(false);
    await leave(page);
    expect(await getLook(page)).toEqual(unchecked);
  });

  test('keyboard: Tab focuses, Space toggles', async ({ openStory }) => {
    const page = await openStory('ui-components-checkbox--basic');
    const { input } = getParts(page);
    const root = page.locator('label');
    const idle = await getLook(page);

    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(true);
    await checkpoint('checkbox-focus', root);
    expect((await getLook(page))['border-top-color']).not.toBe(
      idle['border-top-color'],
    );

    await page.keyboard.press('Space');
    expect(await input.isChecked()).toBe(true);
    expect((await getLook(page)).icon).toBe('visible');
    await checkpoint('checkbox-focus-checked', root);

    await page.keyboard.press('Space');
    expect(await input.isChecked()).toBe(false);
  });

  (
    [
      ['disabled', false],
      ['disabled-checked', true],
    ] as const
  ).forEach(([story, checked]) => {
    test(`${story}: not toggled, not focused`, async ({ openStory }) => {
      const page = await openStory(`ui-components-checkbox--${story}`);
      const { input, box, icon } = getParts(page);
      expect(await getStyle(box, 'cursor')).toBe('not-allowed');
      expect(await getStyle(icon, 'visibility')).toBe(
        checked ? 'visible' : 'hidden',
      );
      const idle = await getLook(page);

      await forceClick(box);
      await forceClick(page.getByText(label));
      await page.keyboard.press('Tab');
      expect(await hasFocus(input)).toBe(false);
      await page.keyboard.press('Space');
      expect(await input.isChecked()).toBe(checked);

      await box.hover({ force: true });
      expect(await getLook(page)).toEqual(idle);
      await checkpoint(`checkbox-${story}-hover`, page.locator('label'));
    });
  });

  test('custom icon and color', async ({ openStory }) => {
    const page = await openStory('ui-components-checkbox--custom');
    const { input, box, icon } = getParts(page);
    await page.getByText(label).click();
    expect(await input.isChecked()).toBe(true);
    await checkpoint('checkbox-custom-checked', page.locator('label'));
    expect(await getStyle(box, 'background-color')).toBe('rgb(255, 255, 255)');
    expect(await getStyle(icon, 'visibility')).toBe('visible');
  });

  test('help button in the label: a tooltip, no toggle', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-checkbox--help');
    const { input } = getParts(page);
    const help = page.getByRole('button');
    await help.hover();
    await page.getByRole('tooltip').waitFor();
    await checkpoint('checkbox-help-hover', page.locator('body'));

    await help.click();
    expect(await input.isChecked()).toBe(false);
    await leave(page);
    await page.getByRole('tooltip').waitFor({ state: 'detached' });
  });
});

describe('Radio', () => {
  const label = 'Отправлять автоматически';
  const getParts = (page: Page) => {
    const input = page.getByRole('radio');
    const circle = getMark(input);
    return { input, circle, dot: circle.locator('span') };
  };

  test('click selects it, once and for all', async ({ openStory }) => {
    const page = await openStory('ui-components-radio--basic');
    const { input, circle, dot } = getParts(page);
    const root = page.locator('label');
    expect(await input.isChecked()).toBe(false);
    expect(await getStyle(dot, 'visibility')).toBe('hidden');
    const idleBorder = await getStyle(circle, 'border-top-color');
    await checkpoint('radio-idle', root);

    await circle.hover();
    await checkpoint('radio-hover', root);
    expect(await getStyle(circle, 'border-top-color')).not.toBe(idleBorder);

    await page.getByText(label).click();
    expect(await input.isChecked()).toBe(true);
    await leave(page);
    await checkpoint('radio-checked', root);
    expect(await getStyle(dot, 'visibility')).toBe('visible');
    expect(await getStyle(circle, 'border-top-color')).not.toBe(idleBorder);

    await circle.click();
    expect(await input.isChecked()).toBe(true);
  });

  test('keyboard: Tab focuses, Space selects', async ({ openStory }) => {
    const page = await openStory('ui-components-radio--basic');
    const { input, circle, dot } = getParts(page);
    const idleBorder = await getStyle(circle, 'border-top-color');

    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(true);
    await checkpoint('radio-focus', page.locator('label'));
    expect(await getStyle(circle, 'border-top-color')).not.toBe(idleBorder);

    await page.keyboard.press('Space');
    expect(await input.isChecked()).toBe(true);
    expect(await getStyle(dot, 'visibility')).toBe('visible');
    await checkpoint('radio-focus-checked', page.locator('label'));
  });

  (
    [
      ['disabled', false],
      ['disabled-checked', true],
    ] as const
  ).forEach(([story, checked]) => {
    test(`${story}: not selected, not focused`, async ({ openStory }) => {
      const page = await openStory(`ui-components-radio--${story}`);
      const { input, circle } = getParts(page);
      const idleBorder = await getStyle(circle, 'border-top-color');
      await forceClick(circle);
      await forceClick(page.getByText(label));
      await page.keyboard.press('Tab');
      expect(await hasFocus(input)).toBe(false);
      expect(await input.isChecked()).toBe(checked);

      await circle.hover({ force: true });
      await checkpoint(`radio-${story}-hover`, page.locator('label'));
      expect(await getStyle(circle, 'border-top-color')).toBe(idleBorder);
    });
  });
});

describe('Switch', () => {
  const getParts = (page: Page) => {
    const input = page.getByRole('checkbox');
    return { input, toggle: getMark(input), root: input.locator('..') };
  };
  // The thumb is the ::after of the toggle: its left edge inside it.
  const getThumbLeft = async (toggle: Locator): Promise<number> => {
    await settle(toggle.page());
    const { left, transform } = await getStyles(
      toggle,
      ['left', 'transform'],
      '::after',
    );
    const shift =
      transform === 'none' ? 0 : Number(transform.split(',')[4].trim());
    return parseFloat(left) + shift;
  };

  test('click on the toggle moves the thumb', async ({ openStory }) => {
    const page = await openStory('ui-components-switch--basic');
    const { input, toggle, root } = getParts(page);
    const offLeft = await getThumbLeft(toggle);
    const offColor = await getStyle(toggle, 'background-color');
    expect(await input.isChecked()).toBe(false);
    await checkpoint('switch-off', root);

    await toggle.click();
    expect(await input.isChecked()).toBe(true);
    const onLeft = await getThumbLeft(toggle);
    await checkpoint('switch-on', root);
    const { width } = await getBox(toggle);
    const thumbWidth = parseFloat(await getStyle(toggle, 'width', '::after'));
    // As far from the right edge as it was from the left one.
    expect(onLeft).toBeGreaterThan(offLeft);
    expect(width - onLeft - thumbWidth).toBeCloseTo(offLeft, 0);
    expect(await getStyle(toggle, 'background-color')).not.toBe(offColor);

    await toggle.click();
    expect(await input.isChecked()).toBe(false);
    expect(await getThumbLeft(toggle)).toBe(offLeft);
  });

  test('click on the text label toggles it', async ({ openStory }) => {
    const page = await openStory('ui-components-switch--label');
    const { input, root } = getParts(page);
    await page.getByText('Label').click();
    expect(await input.isChecked()).toBe(true);
    await checkpoint('switch-label-on', root);

    await page.getByText('Label').click();
    expect(await input.isChecked()).toBe(false);
  });

  test('keyboard: Tab focuses, Space toggles', async ({ openStory }) => {
    const page = await openStory('ui-components-switch--label');
    const { input, toggle, root } = getParts(page);
    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(true);
    await checkpoint('switch-focus', root);
    expect(await getStyle(toggle, 'outline-style')).toBe('solid');

    await page.keyboard.press('Space');
    expect(await input.isChecked()).toBe(true);
    await checkpoint('switch-focus-on', root);
  });

  test('disabled: not toggled, not focused', async ({ openStory }) => {
    const page = await openStory('ui-components-switch--label', {
      args: 'disabled:!true',
    });
    const { input, toggle, root } = getParts(page);
    const left = await getThumbLeft(toggle);
    await forceClick(toggle);
    await forceClick(page.getByText('Label'));
    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(false);
    expect(await input.isChecked()).toBe(false);
    expect(await getThumbLeft(toggle)).toBe(left);
    await checkpoint('switch-disabled', root);
  });
});

describe('Accordion', () => {
  ['basic', 'with-a-lot-of-text'].forEach((story) => {
    test(`${story}: click expands and collapses`, async ({ openStory }) => {
      const page = await openStory(`ui-components-accordion--${story}`);
      const head = page.getByRole('button');
      const body = head.locator('xpath=following-sibling::*[1]');
      const text = body.locator('p');
      const root = head.locator('..');
      const arrow = head.locator('svg');
      const arrowIdle = await getStyle(arrow, 'transform');
      expect(await head.getAttribute('aria-expanded')).toBe('false');
      expect(await getStyle(body, 'opacity')).toBe('0');
      await checkpoint(`accordion-${story}-closed`, root);
      const closedHeight = (await getBox(body)).height;

      await head.click();
      expect(await head.getAttribute('aria-expanded')).toBe('true');
      await checkpoint(`accordion-${story}-open`, root);
      const textBox = await getBox(text);
      const bodyBox = await getBox(body);
      expect(await getStyle(body, 'opacity')).toBe('1');
      expect(await getStyle(text, 'opacity')).toBe('1');
      expect(textBox.height).toBeGreaterThan(0);
      expect(bodyBox.height).toBeGreaterThan(closedHeight + textBox.height - 1);
      expect(await getStyle(arrow, 'transform')).not.toBe(arrowIdle);

      await head.click();
      expect(await head.getAttribute('aria-expanded')).toBe('false');
      await settle(page);
      expect((await getBox(body)).height).toBe(closedHeight);
      expect(await getStyle(body, 'opacity')).toBe('0');
      expect(await getStyle(arrow, 'transform')).toBe(arrowIdle);
    });
  });

  test('keyboard: Enter and Space toggle it', async ({ openStory }) => {
    const page = await openStory('ui-components-accordion--basic');
    const head = page.getByRole('button');
    await page.keyboard.press('Tab');
    expect(await hasFocus(head)).toBe(true);
    await checkpoint('accordion-focus', head.locator('..'));

    await page.keyboard.press('Enter');
    expect(await head.getAttribute('aria-expanded')).toBe('true');
    await checkpoint('accordion-focus-open', head.locator('..'));
    await page.keyboard.press('Space');
    expect(await head.getAttribute('aria-expanded')).toBe('false');
  });

  test('the body slides down over several frames', async ({ openStory }) => {
    const page = await openStory('ui-components-accordion--with-a-lot-of-text');
    const head = page.getByRole('button');
    const heights = await head.evaluate(
      (element: HTMLElement) =>
        new Promise<number[]>((resolve) => {
          const body = element.nextElementSibling!;
          const samples = [body.getBoundingClientRect().height];
          element.click();
          const sample = () => {
            samples.push(body.getBoundingClientRect().height);
            const isMoving = body
              .getAnimations()
              .some(({ playState }) => playState === 'running');
            if (isMoving || samples.length < 5) {
              requestAnimationFrame(sample);
            } else {
              resolve(samples);
            }
          };
          requestAnimationFrame(sample);
        }),
    );
    const end = heights[heights.length - 1];
    expect(end).toBeGreaterThan(heights[0]);
    expect(
      heights.some((height) => height > heights[0] + 1 && height < end - 1),
    ).toBe(true);
    // Never taller than at the end, never shrinking.
    expect([...heights].sort((a, b) => a - b)).toEqual(heights);
  });
});
