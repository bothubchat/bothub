import type { Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getStyles,
  settle,
  test,
  type OpenStory,
  type OpenStoryOptions,
} from './harness';

// How the CSS of the SCSS modules reaches a page: only for a build that has
// it (docs/scss-modules.md), skipped for one with styled-components alone.
// The only tests that look at class names.

/** The stylesheets of the page: with rules of the SCSS modules, or not. */
const getSheets = (page: Page) =>
  page.evaluate(() =>
    [...document.styleSheets].map((sheet) => ({
      isLink: sheet.ownerNode instanceof HTMLLinkElement,
      isStyled:
        sheet.ownerNode instanceof HTMLStyleElement &&
        sheet.ownerNode.hasAttribute('data-styled'),
      // Of the library itself: the rules of a styled() wrapper may select
      // its classes too, but only inside a class of their own.
      isLibrary: [...sheet.cssRules].some(
        (rule) =>
          rule instanceof CSSStyleRule && rule.selectorText.startsWith('.bh-'),
      ),
    })),
  );

type Skip = (condition: boolean, note?: string) => void;

// Known after the first test: the build is the same for the whole file.
let isPackageCssBuild: boolean | undefined;

const openPackageStory = async (
  openStory: OpenStory,
  skip: Skip,
  id: string,
  options?: OpenStoryOptions,
): Promise<Page> => {
  if (isPackageCssBuild === undefined) {
    // A story any build has.
    const page = await openStory('ui-components-button--basic');
    isPackageCssBuild = (await getSheets(page)).some(
      ({ isLibrary }) => isLibrary,
    );
  }
  skip(!isPackageCssBuild, 'the build has no stylesheet of the package');
  return openStory(id, options);
};

describe('the stylesheet of the package', () => {
  [
    'ui-components-button--basic',
    'ui-components-modal--auth',
    'ui-components-fields-range--label',
    'components-message-item--basic',
  ].forEach((id) => {
    test(`one, before the styled-components: ${id}`, async ({
      openStory,
      skip,
    }) => {
      const page = await openPackageStory(openStory, skip, id);
      const sheets = await getSheets(page);
      const library = sheets.filter(({ isLibrary }) => isLibrary);
      expect(library).toEqual([
        { isLink: true, isStyled: false, isLibrary: true },
      ]);
      // An override of an app wins at the same specificity.
      expect(sheets.findIndex(({ isLibrary }) => isLibrary)).toBeLessThan(
        sheets.findIndex(({ isStyled }) => isStyled),
      );
    });
  });
});

describe('migrated components have only the classes of their modules', () => {
  // Stories of migrated components alone, everything in them included. Not
  // of the parts kept as styled() wrappers for the apps (BlockToolbar, …).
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
  // rc-slider's own classes and the one RangeField gives its track.
  const foreignClass = /^(rc-slider|custom-track)/;

  stories.forEach((id) => {
    test(id, async ({ openStory, skip }) => {
      const page = await openPackageStory(openStory, skip, id);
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

describe('a styled() override wins over the module', () => {
  test('Button: idle and hover', async ({ openStory, skip }) => {
    const page = await openPackageStory(
      openStory,
      skip,
      'static-css-buttons--button-overrides',
    );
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
    skip,
  }) => {
    const page = await openPackageStory(
      openStory,
      skip,
      'static-css-fields--text-field-overrides',
    );
    const label = page.getByText('styled(TextFieldLabel)', { exact: true });
    expect(await getStyles(label, ['color'])).toEqual({
      color: 'rgb(211, 47, 47)',
    });
    const section = page.locator('section').filter({
      hasText: 'forwardedAs section',
    });
    expect(await getStyles(section, ['outline-style'])).toEqual({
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
