import { describe, expect } from 'vitest';
import { checkpoint, getBox, getStyle, settle, test } from './harness';

// The page is resized while it is open: the media queries apply to a
// rendered component, as when a phone is turned.
const desktop = { width: 1280, height: 800 };
const tablet = { width: 900, height: 800 };
const phone = { width: 375, height: 800 };

describe('breakpoints', () => {
  test('AdaptiveButton: the label is hidden on a phone', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-button-adaptive--basic');
    const button = page.getByRole('button');
    const label = button.locator('span');
    expect(await label.isVisible()).toBe(true);
    const wide = (await getBox(button)).width;

    await page.setViewportSize(phone);
    await settle(page);
    expect(await label.isVisible()).toBe(false);
    expect((await getBox(button)).width).toBeLessThan(wide / 2);
    await checkpoint('adaptive-button-phone', button);

    await page.setViewportSize(tablet);
    await settle(page);
    await checkpoint('adaptive-button-tablet', button);

    await page.setViewportSize(desktop);
    await settle(page);
    expect(await label.isVisible()).toBe(true);
    await checkpoint('adaptive-button-desktop', button);
  });

  test('Tabs: wrap on a desktop, one row on a phone', async ({ openStory }) => {
    const page = await openStory('ui-components-tab-list--basic', desktop);
    const root = page.locator('#storybook-root > *').first();
    const tabs = page.locator('button:visible');
    const getRows = async () => {
      const boxes = await tabs.evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().top),
      );
      return { tabs: boxes.length, rows: new Set(boxes).size };
    };

    await page.setViewportSize({ width: 600, height: 800 });
    await settle(page);
    expect(await getRows()).toEqual({ tabs: 6, rows: 2 });
    await checkpoint('tabs-600', root);

    await page.setViewportSize(phone);
    await settle(page);
    expect(await getRows()).toEqual({ tabs: 6, rows: 1 });
    await checkpoint('tabs-phone', root);
  });

  test('Modal: narrower with a smaller title', async ({ openStory }) => {
    const page = await openStory('ui-components-modal--auth');
    const dialog = page.getByRole('dialog');
    const title = page.getByText('Авторизация');
    const measure = async (name: string) => {
      await settle(page);
      await checkpoint(`modal-${name}`, dialog);
      return {
        width: (await getBox(dialog)).width,
        // Unscaled: the scale depends on the width too.
        fontSize:
          parseFloat(await getStyle(title, 'font-size')) /
          Number(await getStyle(page.locator('html'), '--bothub-scale')),
      };
    };
    const onDesktop = await measure('desktop');
    await page.setViewportSize(tablet);
    const onTablet = await measure('tablet');
    await page.setViewportSize(phone);
    const onPhone = await measure('phone');

    expect(onDesktop.fontSize).toBeCloseTo(22, 1);
    expect(onTablet.fontSize).toBeCloseTo(20, 1);
    expect(onPhone.fontSize).toBeCloseTo(18, 1);
    expect(onPhone.width).toBeLessThan(phone.width);
    expect(onPhone.width).toBeGreaterThan(phone.width * 0.8);
  });

  test('Drawer: the whole width on a phone', async ({ openStory }) => {
    const page = await openStory('ui-components-drawer--basic');
    const panel = page.getByRole('dialog');
    expect((await getBox(panel)).width).toBeLessThan(desktop.width / 2);
    await checkpoint('drawer-desktop', panel);

    await page.setViewportSize(phone);
    await settle(page);
    const box = await getBox(panel);
    expect(box.x).toBeCloseTo(0, 0);
    expect(box.width).toBeGreaterThanOrEqual(phone.width);
    await checkpoint('drawer-phone', panel);
  });

  test('Dropzone: another border on a tablet and a phone', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-fields-dropzone--default');
    const field = page.locator('input[type="file"]').locator('..');
    const getBorder = async (name: string) => {
      await settle(page);
      await checkpoint(`dropzone-${name}`, field);
      return {
        isDrawn: (await getStyle(field, 'border-top-style')) === 'solid',
        isPicture: (await getStyle(field, 'background-image')) !== 'none',
      };
    };
    expect(await getBorder('desktop')).toEqual({
      isDrawn: false,
      isPicture: true,
    });
    await page.setViewportSize(tablet);
    expect(await getBorder('tablet')).toEqual({
      isDrawn: true,
      isPicture: false,
    });
    await page.setViewportSize(phone);
    expect(await getBorder('phone')).toEqual({
      isDrawn: true,
      isPicture: false,
    });
  });

  test('Block: the padding of the body', async ({ openStory }) => {
    const page = await openStory('ui-components-block--toolbar');
    const content = page
      .getByRole('heading', { name: 'Content' })
      .first()
      .locator('..');
    const getPadding = async (name: string) => {
      await settle(page);
      await checkpoint(`block-${name}`, content.locator('xpath=../../../..'));
      return parseFloat(await getStyle(content, 'padding-left'));
    };
    const paddings = [await getPadding('desktop')];
    await page.setViewportSize(phone);
    paddings.push(await getPadding('phone'));
    expect(paddings[0]).not.toBe(paddings[1]);
  });
});
