import type { Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import { getStyles, isFirefox, settle, test } from './harness';

// The rules of normalize.css as strong as a class. An app may load it after
// the package's CSS (admin does); the styles of styled-components always came
// after both.
const reset = `
  [type='button'] { -webkit-appearance: button; }
  [type='button']:-moz-focusring { outline: 1px dotted ButtonText; }
`;

const addReset = (page: Page): Promise<void> =>
  page.evaluate((css) => {
    const style = document.createElement('style');
    style.textContent = css;
    const styled = document.querySelector('style[data-styled]');
    if (styled) {
      styled.before(style);
    } else {
      document.head.append(style);
    }
  }, reset);

describe('normalize.css after the package CSS', () => {
  (
    [
      ['Tab', 'ui-components-tab-item--basic'],
      ['SwitcherSelect', 'ui-components-switcherselect--basic'],
    ] as const
  ).forEach(([name, story]) => {
    test(`${name} keeps its focus outline`, async ({ openStory }) => {
      // At this width the scale is 1: the outline is exactly 2px.
      const page = await openStory(story, { width: 1920 });
      await addReset(page);
      await page.keyboard.press('Tab');
      await settle(page);

      expect(
        await getStyles(page.locator('button:focus'), [
          'outline-style',
          'outline-width',
        ]),
      ).toEqual({ 'outline-style': 'solid', 'outline-width': '2px' });
    });
  });

  test('ScrollableTabs buttons have no native appearance', async ({
    openStory,
  }) => {
    const page = await openStory(
      'ui-components-scrollabletabs--tabs-as-buttons',
    );
    await addReset(page);

    const tab = page.locator('button[aria-pressed]').first();
    expect(await getStyles(tab, ['appearance'])).toEqual({
      appearance: 'none',
    });
  });

  test.runIf(isFirefox)('the reset does apply', async ({ openStory }) => {
    const page = await openStory(
      'ui-components-scrollabletabs--tabs-as-buttons',
    );
    await addReset(page);
    await page.keyboard.press('Tab');

    expect(
      await getStyles(page.locator('button:focus'), ['outline-style']),
    ).toEqual({ 'outline-style': 'dotted' });
  });
});
