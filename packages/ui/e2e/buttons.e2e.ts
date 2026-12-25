import type { Locator } from 'playwright-core';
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
  isInViewport,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
} from './harness';

const lookProperties = [
  'background-color',
  'background-image',
  'box-shadow',
  'opacity',
  'transform',
] as const;

const getLook = async (button: Locator) => {
  await settle(button.page());
  return getStyles(button, lookProperties);
};

describe('Button', () => {
  // Every variant reacts to the mouse in its own way.
  const variants: [variant: string, onHover: boolean][] = [
    ['primary', true],
    ['primary-transparent', true],
    ['primary-outline', true],
    ['secondary', true],
    ['success', true],
    ['gradient', true],
    // Only their text or icon changes, see below.
    ['text', false],
    ['help', false],
  ];
  variants.forEach(([variant, onHover]) => {
    test(`${variant}: idle, hover, press`, async ({ openStory }) => {
      const page = await openStory('ui-components-button--basic', {
        args: `variant:${variant}`,
      });
      const button = page.getByRole('button');
      await handleArg(page, 'onClick');

      const idle = await getLook(button);
      expect(await getStyle(button, 'cursor')).toBe(
        variant === 'help' ? 'help' : 'pointer',
      );
      await checkpoint(`${variant}-idle`, button);

      await button.hover();
      const hover = await getLook(button);
      if (onHover) {
        expect(hover).not.toEqual(idle);
      } else {
        expect(hover).toEqual(idle);
      }
      await checkpoint(`${variant}-hover`, button);

      await page.mouse.down();
      const pressed = await getLook(button);
      // translateY(1px), scaled.
      expect(pressed.transform).toMatch(
        /^matrix\(1, 0, 0, 1, 0, (0\.\d+|1)\)$/,
      );
      await checkpoint(`${variant}-pressed`, button);

      await page.mouse.up();
      expect(await takeCalls(page)).toEqual(['onClick']);
      expect(await getLook(button)).toEqual(hover);

      await leave(page);
      expect(await getLook(button)).toEqual(idle);
    });
  });

  test('text: the label is accented on hover', async ({ openStory }) => {
    const page = await openStory('ui-components-button--basic', {
      args: 'variant:text',
    });
    const label = page.getByText('Click Me');
    const idle = await getStyle(label, 'color');

    await label.hover();
    await settle(page);
    expect(await getStyle(label, 'color')).not.toBe(idle);

    await leave(page);
    await settle(page);
    expect(await getStyle(label, 'color')).toBe(idle);
  });

  test('keyboard: Tab focuses, Enter and Space click', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-button--basic');
    const button = page.getByRole('button', { name: 'Click Me' });
    await handleArg(page, 'onClick');
    expect(await hasFocus(button)).toBe(false);

    await page.keyboard.press('Tab');
    expect(await hasFocus(button)).toBe(true);
    await checkpoint('focus', button);
    expect(await getStyle(button, 'outline-style')).not.toBe('none');

    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    expect(await takeCalls(page)).toEqual(['onClick', 'onClick']);
  });

  test('disabled: no click, no focus, no hover look', async ({ openStory }) => {
    const page = await openStory('ui-components-button--disabled');
    const button = page.getByRole('button', { name: 'Click Me' });
    await handleArg(page, 'onClick');
    const idle = await getLook(button);
    expect(await getStyle(button, 'cursor')).toBe('not-allowed');

    // `force`: Playwright waits for an enabled button otherwise.
    await button.click({ force: true });
    expect(await getLook(button)).toEqual(idle);
    await checkpoint('disabled-hover', button);

    await page.keyboard.press('Tab');
    expect(await hasFocus(button)).toBe(false);
    await page.keyboard.press('Enter');
    expect(await takeCalls(page)).toEqual([]);

    // Enabled again, the same button works.
    await setArgs(page, { disabled: false });
    await settle(page);
    expect(await getLook(button)).not.toEqual(idle);
    await button.click();
    expect(await takeCalls(page)).toEqual(['onClick']);
  });

  test('skeleton: no hover look', async ({ openStory }) => {
    const page = await openStory('ui-components-button--skeleton');
    const button = page.getByRole('button');
    const idle = await getLook(button);
    expect(await getStyle(button, 'cursor')).toBe('progress');

    await button.hover();
    expect(await getLook(button)).toEqual(idle);
    await checkpoint('skeleton-hover', button);
  });

  ['start-icon', 'end-icon', 'icon'].forEach((story) => {
    test(`${story}: hover`, async ({ openStory }) => {
      const page = await openStory(`ui-components-button--${story}`);
      const button = page.getByRole('button');
      const [buttonBox, iconBox] = await Promise.all([
        getBox(button),
        getBox(button.locator('svg')),
      ]);
      // The icon is vertically centered.
      expect(getCenter(iconBox).y).toBeCloseTo(getCenter(buttonBox).y, 0);
      await checkpoint(`${story}-idle`, button);
      await button.hover();
      await checkpoint(`${story}-hover`, button);
    });
  });

  test('icon, text variant: the icon is accented on hover', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-button--icon', {
      args: 'variant:text',
    });
    const button = page.getByRole('button');
    const icon = button.locator('svg path').first();
    const idle = await getStyle(icon, 'fill');
    await button.hover();
    await checkpoint('icon-text-hover', button);
    expect(await getStyle(icon, 'fill')).not.toBe(idle);
  });

  test('tooltip: shown under the button on hover, hidden on leave', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-button--with-tooltip');
    const button = page.getByRole('button', { name: 'Click Me' });
    const tooltip = page.getByRole('tooltip');
    expect(await tooltip.count()).toBe(0);

    await button.hover();
    await tooltip.waitFor();
    await checkpoint('tooltip', page.locator('body'));
    expect(await getText(tooltip)).toBe('Поиск в интернете при необходимости');
    expect(await tooltip.evaluate((node) => node.parentElement?.id)).toBe(
      'bothub_portal',
    );
    const [buttonBox, tooltipBox] = await Promise.all([
      getBox(button),
      getBox(tooltip),
    ]);
    const gap = tooltipBox.y - (buttonBox.y + buttonBox.height);
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(10);
    // Centered even over the edge of the page: the tooltip is wider than the
    // space to the left of the button.
    expect(getCenter(tooltipBox).x).toBeCloseTo(getCenter(buttonBox).x, 0);

    await leave(page);
    await tooltip.waitFor({ state: 'detached' });
  });
});

describe('AdaptiveButton', () => {
  test('desktop: an icon and a label, no tooltip', async ({ openStory }) => {
    const page = await openStory('ui-components-button-adaptive--basic');
    const button = page.getByRole('button');
    const label = button.getByText('Скачать изображение');
    expect(await label.isVisible()).toBe(true);
    await checkpoint('adaptive-desktop-idle', button);

    await button.hover();
    await checkpoint('adaptive-desktop-hover', button);
    expect(await page.getByRole('tooltip').isVisible()).toBe(false);
  });

  test('mobile: only an icon, the label is in the tooltip', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-button-adaptive--basic', {
      width: 375,
    });
    const button = page.getByRole('button');
    expect(await button.getByText('Скачать изображение').isVisible()).toBe(
      false,
    );
    const { width, height } = await getBox(button);
    expect(width).toBeCloseTo(height, 0);
    await checkpoint('adaptive-mobile-idle', button);

    await button.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('adaptive-mobile-hover', page.locator('body'));
    expect(await getText(tooltip)).toBe('Скачать изображение');
    expect(await isInViewport(tooltip)).toBe(true);

    await leave(page);
    await tooltip.waitFor({ state: 'detached' });
  });
});

describe('Chip', () => {
  test('the delete button: hover, click', async ({ openStory }) => {
    const page = await openStory('ui-components-chip--input');
    const button = page.getByRole('button');
    const chip = button.locator('..');
    await handleArg(page, 'onDelete');
    const icon = button.locator('path').first();
    const idle = await getStyle(icon, 'fill');
    await checkpoint('chip-idle', chip);

    await button.hover();
    await checkpoint('chip-delete-hover', chip);
    expect(await getStyle(icon, 'fill')).not.toBe(idle);
    await button.click();
    expect(await takeCalls(page)).toEqual(['onDelete']);
  });
});
