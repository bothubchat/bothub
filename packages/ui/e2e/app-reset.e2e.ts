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
      ['Tab', 'ui-components-tab-item--basic', 1],
      ['SwitcherSelect', 'ui-components-switcherselect--basic', 1],
      ['Message, an action,', 'components-message-item--assistant', 1],
      // After the two actions and their menu.
      [
        'Message, a version,',
        'components-message-item--new-design-features',
        4,
      ],
      ['Message, copy of code,', 'components-message-item--multiline-code', 1],
      // The player itself is the first.
      ['MessageVideo', 'components-message-item--video', 2],
      // The text is focused by itself.
      ['InputMessage', 'components-message-input--basic', 1],
    ] as const
  ).forEach(([name, story, tabs]) => {
    test(`${name} keeps its focus outline`, async ({ openStory }) => {
      // At this width the scale is 1: the outline is exactly 2px.
      const page = await openStory(story, { width: 1920 });
      await addReset(page);
      for (let index = 0; index < tabs; index += 1) {
        await page.keyboard.press('Tab');
      }
      await settle(page);

      expect(
        await getStyles(page.locator('button:focus'), [
          'outline-style',
          'outline-width',
        ]),
      ).toEqual({ 'outline-style': 'solid', 'outline-width': '2px' });
    });
  });

  (
    [
      [
        'ScrollableTabs',
        'ui-components-scrollabletabs--tabs-as-buttons',
        'button[aria-pressed]',
      ],
      [
        'Message, an action,',
        'components-message-item--assistant',
        'button[aria-label="Копировать"]',
      ],
      [
        'Message, a version,',
        'components-message-item--new-design-features',
        'button:has(+ div):has(svg)',
      ],
      [
        'Message, copy of code,',
        'components-message-item--multiline-code',
        '#storybook-root pre button',
      ],
    ] as const
  ).forEach(([name, story, selector]) => {
    test(`${name} has no native appearance`, async ({ openStory }) => {
      const page = await openStory(story);
      await addReset(page);

      expect(
        await getStyles(page.locator(selector).first(), ['appearance']),
      ).toEqual({ appearance: 'none' });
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
