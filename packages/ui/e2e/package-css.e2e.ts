import type { Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import { checkpoint, getStyles, settle, test } from './harness';

// How the CSS of the package reaches a page, and that the CSS of an app wins
// over it (docs/scss-modules.md). The only tests that look at class names.
//
// The stories stand for an app: their SCSS modules (`story-…` classes) are
// ordinary CSS, loaded after the stylesheet of the package.

/** The stylesheets of the page, in their order. */
const getSheets = (page: Page) =>
  page.evaluate(() =>
    [...document.styleSheets].map((sheet) => {
      const selectors = [...sheet.cssRules].flatMap((rule) =>
        rule instanceof CSSStyleRule ? [rule.selectorText] : [],
      );
      return {
        isLink: sheet.ownerNode instanceof HTMLLinkElement,
        /** The components of the package. */
        isPackage: selectors.some(
          (selector) =>
            selector.startsWith('.bh-') && !selector.includes('.story-'),
        ),
        /** The theme, the page and the scale: `<style>` of the provider. */
        isProvider: selectors.some((selector) => selector === ':root'),
        isApp: selectors.some((selector) => selector.startsWith('.story-')),
      };
    }),
  );

describe('the stylesheet of the package', () => {
  [
    'ui-components-button--basic',
    'ui-components-menu--basic',
    'ui-components-modal--auth',
    'components-message-item--basic',
    'static-css-fields--text-field-overrides',
  ].forEach((id) => {
    test(`one file, before the CSS of an app: ${id}`, async ({ openStory }) => {
      const page = await openStory(id);
      const sheets = await getSheets(page);
      expect(sheets.filter(({ isPackage }) => isPackage)).toEqual([
        { isLink: true, isPackage: true, isProvider: false, isApp: false },
      ]);

      const position = sheets.findIndex(({ isPackage }) => isPackage);
      const later = sheets.slice(position + 1);
      const isLater = (name: 'isApp' | 'isProvider') =>
        later.filter((sheet) => sheet[name]).length ===
        sheets.filter((sheet) => sheet[name]).length;
      // A class of an app wins at the same specificity.
      expect(isLater('isApp')).toBe(true);
      // The provider sets its variables over the ones of the package.
      expect(later.some(({ isProvider }) => isProvider)).toBe(true);
      expect(isLater('isProvider')).toBe(true);
    });
  });

  test('the stories do have CSS of an app', async ({ openStory }) => {
    const page = await openStory('static-css-fields--text-field-overrides');
    expect((await getSheets(page)).some(({ isApp }) => isApp)).toBe(true);
  });
});

describe('components have only the classes of their modules', () => {
  const stories = [
    'components-message-action--basic',
    'components-message-input--basic',
    'components-message-list--basic',
    'components-sidebar--basic',
    'components-themebutton--basic',
    'components-themecards--basic',
    'components-themeschemes--basic',
    'ui-components-accordion--basic',
    'ui-components-avatar--default',
    'ui-components-badge--basic',
    'ui-components-block--title',
    'ui-components-button--start-icon',
    'ui-components-button-adaptive--basic',
    'ui-components-checkbox--basic',
    'ui-components-chip--basic',
    'ui-components-fields-file--basic',
    'ui-components-fields-range--label',
    'ui-components-fields-text--start-icon',
    'ui-components-fields-textarea--basic',
    'ui-components-loader--basic',
    'ui-components-menutabs--basic',
    'ui-components-modal--auth',
    'ui-components-paginator--basic',
    'ui-components-progress--basic',
    'ui-components-radio--basic',
    'ui-components-skeleton--basic',
    'ui-components-stepper--basic',
    'ui-components-switch--label',
    'ui-components-switcherselect--basic',
    'ui-components-tab-list--basic',
    'ui-components-typography--basic',
  ];
  // rc-slider's own classes, the one RangeField gives its track and what a
  // story puts into the props of a component.
  const foreignClass = /^(rc-slider|custom-track|story-)/;

  stories.forEach((id) => {
    test(id, async ({ openStory }) => {
      const page = await openStory(id);
      const classes = await page
        .locator('#storybook-root')
        .evaluate((root) => [
          ...new Set(
            [...root.querySelectorAll('[class]')].flatMap((element) => [
              ...element.classList,
            ]),
          ),
        ]);
      expect(classes.length).toBeGreaterThan(0);
      expect(
        classes.filter(
          (name) => !name.startsWith('bh-') && !foreignClass.test(name),
        ),
      ).toEqual([]);
    });
  });
});

describe('a class of an app wins over the module', () => {
  test('Button: idle and hover', async ({ openStory }) => {
    const page = await openStory('static-css-buttons--button-overrides');
    const button = page.getByRole('button', {
      name: 'Overridden',
      exact: true,
    });
    await button.scrollIntoViewIfNeeded();
    const properties = ['background-color', 'cursor'] as const;
    expect(await getStyles(button, properties)).toEqual({
      'background-color': 'rgb(51, 51, 85)',
      cursor: 'default',
    });
    await checkpoint('override-button', button);

    await button.hover();
    await settle(page);
    expect(await getStyles(button, properties)).toEqual({
      'background-color': 'rgb(85, 85, 51)',
      cursor: 'default',
    });
    await checkpoint('override-button-hover', button);
  });

  test('TextField: the root, the part and a part selector', async ({
    openStory,
  }) => {
    const page = await openStory('static-css-fields--text-field-overrides');
    const label = page.locator('.story-static-css-fields__important-label');
    expect(await getStyles(label, ['color'])).toEqual({
      color: 'rgb(211, 47, 47)',
    });
    const root = page.locator('.story-static-css-fields__as-section');
    expect(await getStyles(root, ['outline-style'])).toEqual({
      'outline-style': 'dashed',
    });
    // `label { background: none; input { text-align: center } }`
    const input = page
      .locator('input')
      .and(page.locator('[value="#1C64F2"]'))
      .first();
    expect(await getStyles(input, ['text-align', 'font-weight'])).toEqual({
      'text-align': 'center',
      'font-weight': '600',
    });
    expect(await getStyles(input.locator('..'), ['background-color'])).toEqual({
      'background-color': 'rgba(0, 0, 0, 0)',
    });
  });
});
