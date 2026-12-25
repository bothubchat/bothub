import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  setArgs,
  settle,
  test,
} from './harness';

const getScroll = (scroller: Locator) =>
  scroller.evaluate(
    ({
      scrollLeft,
      scrollTop,
      scrollWidth,
      scrollHeight,
      clientWidth,
      clientHeight,
    }) => ({
      left: scrollLeft,
      top: scrollTop,
      maxLeft: scrollWidth - clientWidth,
      maxTop: scrollHeight - clientHeight,
    }),
  );

/**
 * The sides of a Scrollbar with a shadow: the layer of the shadows comes
 * after the scrolling element and has an element per visible one.
 */
const getShadows = async (scroller: Locator): Promise<string[]> => {
  await settle(scroller.page());
  return scroller.evaluate((element) => {
    const area = element.getBoundingClientRect();
    return [...element.nextElementSibling!.children].map((shadow) => {
      const { opacity, backgroundImage } = getComputedStyle(
        shadow.firstElementChild!,
      );
      if (opacity !== '1' || !backgroundImage.includes('gradient')) {
        return 'invisible';
      }
      // The gradient goes to the side; `to bottom` is the default one.
      const side = (backgroundImage.match(/to (left|right|top)/)?.[1] ??
        'bottom') as 'left' | 'right' | 'top' | 'bottom';
      const offset = shadow.getBoundingClientRect()[side] - area[side];
      return Math.abs(offset) < 1 ? side : `${side}, misplaced by ${offset}`;
    });
  });
};

const wheelOver = async (scroller: Locator, deltaX: number, deltaY: number) => {
  const page = scroller.page();
  const { x, y } = getCenter(await getBox(scroller));
  await page.mouse.move(x, y);
  await page.mouse.wheel(deltaX, deltaY);
  await settle(page);
};

describe('Block', () => {
  const getParts = (page: Page) => {
    // The scrolling element is around the content of the children.
    const scroller = page
      .getByRole('heading', { name: 'Content' })
      .first()
      .locator('xpath=../..');
    // The root is around the body and its Scrollbar.
    return { scroller, root: scroller.locator('xpath=../../..') };
  };

  ['basic', 'title', 'toolbar', 'rectangular'].forEach((story) => {
    test(`${story}: the wheel scrolls the body, shadows at its ends`, async ({
      openStory,
    }) => {
      const page = await openStory(`ui-components-block--${story}`);
      const { scroller, root } = getParts(page);
      const first = page.getByRole('heading', { name: 'Content' }).first();
      const start = await getScroll(scroller);
      expect(start.top).toBe(0);
      expect(start.maxTop).toBeGreaterThan(500);
      expect(await getShadows(scroller)).toEqual(['bottom']);
      await checkpoint(`block-${story}-top`, root);
      const firstTop = (await getBox(first)).y;
      const title = page.getByRole('heading', { name: 'Title' });
      const titleTop = story === 'basic' ? null : (await getBox(title)).y;

      await wheelOver(scroller, 0, 300);
      expect((await getScroll(scroller)).top).toBe(300);
      expect((await getBox(first)).y).toBeCloseTo(firstTop - 300, 0);
      expect(await getShadows(scroller)).toEqual(['top', 'bottom']);
      await checkpoint(`block-${story}-middle`, root);

      await wheelOver(scroller, 0, 10_000);
      const end = await getScroll(scroller);
      expect(end.maxTop - end.top).toBeLessThan(1);
      expect(await getShadows(scroller)).toEqual(['top']);
      await checkpoint(`block-${story}-bottom`, root);
      if (titleTop !== null) {
        // The head doesn't scroll.
        expect((await getBox(title)).y).toBe(titleTop);
      }

      await wheelOver(scroller, 0, -10_000);
      expect((await getScroll(scroller)).top).toBe(0);
      expect(await getShadows(scroller)).toEqual(['bottom']);
    });
  });

  test('the scrollbar can be dragged', async ({ openStory }) => {
    const page = await openStory('ui-components-block--basic');
    const { scroller, root } = getParts(page);
    const box = await getBox(scroller);
    const scrollbarWidth = await scroller.evaluate(
      (element: HTMLElement) => element.offsetWidth - element.clientWidth,
    );
    // `size={6}`, scaled.
    expect(scrollbarWidth).toBeGreaterThan(3);
    expect(scrollbarWidth).toBeLessThanOrEqual(6);

    const x = box.x + box.width - scrollbarWidth / 2;
    await page.mouse.move(x, box.y + 20);
    await checkpoint('block-scrollbar-hover', root);
    await page.mouse.down();
    await page.mouse.move(x, box.y + 220, { steps: 5 });
    await settle(page);
    expect((await getScroll(scroller)).top).toBeGreaterThan(200);
    await checkpoint('block-scrollbar-dragged', root);
    await page.mouse.up();
  });

  test('short content: no scroll, no shadows', async ({ openStory }) => {
    const page = await openStory('ui-components-block--title');
    await setArgs(page, { children: 'Short' });
    const content = page.getByText('Short', { exact: true });
    const scroller = content.locator('..');
    await content.waitFor();
    // The scaled line height is fractional, the scroll size is rounded up.
    expect((await getScroll(scroller)).maxTop).toBeLessThanOrEqual(1);
    expect(await getShadows(scroller)).toEqual([]);
    await checkpoint('block-short', scroller.locator('xpath=../../..'));
  });
});

describe('horizontal lists on a phone', () => {
  test('Tabs: scrolls sideways, shadows at its ends', async ({ openStory }) => {
    const page = await openStory('ui-components-tab-list--basic', {
      width: 375,
    });
    const scroller = page
      .locator('button:visible')
      .first()
      .locator('xpath=../..');
    const root = scroller.locator('..');
    expect(await getShadows(scroller)).toEqual(['right']);
    await checkpoint('tabs-start', root);

    await wheelOver(scroller, 100, 0);
    expect((await getScroll(scroller)).left).toBe(100);
    expect(await getShadows(scroller)).toEqual(['left', 'right']);
    await checkpoint('tabs-middle', root);

    await wheelOver(scroller, 5000, 0);
    const end = await getScroll(scroller);
    expect(end.maxLeft - end.left).toBeLessThan(1);
    expect(await getShadows(scroller)).toEqual(['left']);
    await checkpoint('tabs-end', root);
  });

  test('MenuTabs: a vertical wheel scrolls it sideways', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-menutabs--basic', {
      width: 375,
    });
    const list = page.getByRole('tablist');
    const scroller = list.locator('..');
    const root = scroller.locator('..');
    await setArgs(page, {
      tabs: Array.from({ length: 10 }, (_, index) => ({
        value: `tab${index + 1}`,
        label: `Tab ${index + 1}`,
      })),
    });
    const last = page.getByRole('tab', { name: 'Tab 10' });
    await last.waitFor();
    expect(await getShadows(scroller)).toEqual(['right']);
    await checkpoint('menu-tabs-start', root);

    await wheelOver(scroller, 0, 120);
    expect((await getScroll(scroller)).left).toBe(120);
    expect(await getShadows(scroller)).toEqual(['left', 'right']);
    await checkpoint('menu-tabs-middle', root);

    // Down to the end, a wheel per notch: the last ones don't move it.
    await wheelOver(scroller, 0, 5000);
    expect(await getShadows(scroller)).toEqual(['left']);
    await last.click();
    await settle(page);
    expect(await last.getAttribute('aria-selected')).toBe('true');
    const [tabBox, lineBox] = await Promise.all([
      getBox(last),
      getBox(list.locator('xpath=./*[last()]')),
    ]);
    // The line is under the tab in the scrolled list too.
    expect(lineBox.x).toBeCloseTo(tabBox.x, 0);
    await checkpoint('menu-tabs-end', root);
  });
});

describe('Scrollbar', () => {
  test('its colors differ from a native scrollbar', async ({ openStory }) => {
    const page = await openStory('ui-components-block--basic');
    const scroller = page
      .getByRole('heading', { name: 'Content' })
      .first()
      .locator('xpath=../..');
    expect(await getStyle(scroller, 'overflow-y')).toBe('auto');
    const colors = await scroller.evaluate((element) =>
      ['', '-thumb', '-track'].map(
        (part) =>
          getComputedStyle(element, `::-webkit-scrollbar${part}`)
            .backgroundColor,
      ),
    );
    expect(new Set(colors).size).toBeGreaterThan(1);
  });
});
