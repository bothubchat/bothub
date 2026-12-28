import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getText,
  handleArg,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
} from './harness';

const getRoot = (page: Page) => page.locator('#storybook-root > div').first();

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

/** Which of the radio buttons are checked. */
const getChecked = (page: Page) =>
  page
    .getByRole('radio')
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLInputElement).checked),
    );

describe('ThemeCards', () => {
  const titles = {
    titleDark: 'Тёмная',
    titleLight: 'Светлая',
    titleSystem: 'Системная',
  };
  const getCards = (page: Page) =>
    page
      .getByRole('img', { name: /^theme-/ })
      .locator('xpath=ancestor::button');

  test('a click chooses a card', async ({ openStory }) => {
    const page = await openStory('components-themecards--basic');
    await setArgs(page, titles);
    await handleArg(page, 'onChange');
    const cards = getCards(page);
    const root = getRoot(page);
    await leave(page);
    await checkpoint('cards-idle', root);
    expect(await getChecked(page)).toEqual([false, false, false]);
    expect(await cards.allInnerTexts()).toEqual([
      'Тёмная',
      'Светлая',
      'Системная',
    ]);
    await cards.nth(1).hover();
    await checkpoint('cards-hover', root);
    expect(await getStyle(cards.nth(1), 'cursor')).toBe('pointer');
    await cards.nth(1).click();
    await leave(page);
    await checkpoint('cards-chosen', root);
    expect(await getChecked(page)).toEqual([false, true, false]);
    await cards.nth(2).click({ position: { x: 150, y: 150 } });
    expect(await getChecked(page)).toEqual([false, false, true]);
    expect(await takeCalls(page)).toEqual([
      'onChange(light)',
      'onChange(system)',
    ]);

    // The parent changes its mind.
    await setArgs(page, { initialChecked: 'dark' });
    await expect.poll(() => getChecked(page)).toEqual([true, false, false]);
  });

  test('the picture of the system, light theme, a live resize', async ({
    openStory,
  }) => {
    const page = await openStory('components-themecards--basic', {
      theme: 'light',
    });
    await setArgs(page, { ...titles, initialChecked: 'system' });
    const cards = getCards(page);
    const getPictures = () =>
      cards
        .locator('img')
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('src')));
    await leave(page);
    await checkpoint('cards-light', page.locator('body'));
    let [dark, light, system] = await getPictures();
    expect(system).toBe(light);
    await setArgs(page, { isSystemDark: true });
    await checkpoint('cards-system-dark', page.locator('body'));
    [dark, light, system] = await getPictures();
    expect(system).toBe(dark);

    const heights: number[] = [];
    for (const width of [1280, 1000, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await checkpoint(`cards-${width}`, page.locator('body'));
      heights.push((await getBox(cards.first().locator('img'))).height);
      const [first, second] = [
        await getBox(cards.first()),
        await getBox(cards.nth(1)),
      ];
      // A column on a phone.
      expect(second.y > first.y).toBe(width === 375);
      expect(second.x > first.x).toBe(width !== 375);
    }
    expect(new Set(heights).size).toBeGreaterThan(1);
  });
});

describe('ThemeButton', () => {
  test('hover, chosen, a click', async ({ openStory }) => {
    const page = await openStory('components-themebutton--basic');
    await handleArg(page, 'onClick');
    const button = getRoot(page).getByRole('button');
    const outline = button.locator('xpath=..');
    await leave(page);
    await checkpoint('theme-button', getRoot(page));
    expect(await getStyle(outline, 'background-image')).toBe('none');
    await button.hover();
    await checkpoint('theme-button-hover', getRoot(page));
    expect(await getStyle(button, 'cursor')).toBe('pointer');
    await button.click();
    expect(await takeCalls(page)).toEqual(['onClick']);
    await setArgs(page, { active: true });
    await leave(page);
    await checkpoint('theme-button-active', getRoot(page));
    expect(await getStyle(outline, 'background-image')).toContain('gradient');
  });
});

describe('ThemeSchemes', () => {
  /** Two themes of a user: the default colors with other accents. */
  const addCustomThemes = async (page: Page) => {
    await page.evaluate(async () => {
      const { storyStoreValue } = window.__STORYBOOK_PREVIEW__;
      const { initialArgs } = await storyStoreValue.loadStory({
        storyId: 'components-themebutton--basic',
      });
      interface Colors {
        accent: object;
        grayScale: object;
        base: object;
      }
      const { colors } = initialArgs.theme as { colors: Colors };
      const createColors = (accent: string, background: string) => ({
        ...colors,
        accent: { ...colors.accent, primary: accent, primaryLight: accent },
        grayScale: {
          ...colors.grayScale,
          gray2: accent,
          gray3: background,
          gray4: background,
        },
      });
      const lime = createColors('#84cc16', '#1a2e05');
      const pink = createColors('#ec4899', '#500724');
      window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
        storyId: new URLSearchParams(window.location.search).get('id'),
        updatedArgs: {
          customColorsArray: [
            { dark: lime, light: lime },
            { dark: pink, light: pink },
          ],
          customThemeIndex: 1,
          editTooltipText: 'Изменить',
          resetTooltipText: 'Сбросить',
        },
      });
    });
    await settle(page);
  };
  /** The parts of a section, by its radio button. */
  const getSection = (page: Page, title: string) => {
    const label = page.getByText(title).locator('xpath=ancestor::label');
    return {
      label,
      buttons: label
        .locator('xpath=following-sibling::div')
        .getByRole('button'),
    };
  };

  test('a click chooses a scheme and its section', async ({ openStory }) => {
    const page = await openStory('components-themeschemes--basic');
    await handleArg(page, 'onClick');
    const root = getRoot(page);
    const standard = getSection(page, 'Стандартная тема');
    const colorful = getSection(page, 'Цветная тема');
    const getActive = async () => {
      await settle(page);
      return colorful.buttons.evaluateAll((nodes) =>
        nodes
          .map((node) => getComputedStyle(node.parentElement!).backgroundImage)
          .map((image, index) => (image === 'none' ? -1 : index))
          .filter((index) => index >= 0),
      );
    };
    await leave(page);
    await checkpoint('schemes', root);
    expect(await colorful.buttons.count()).toBe(12);
    // Every one has the colors of its theme.
    const colors = await colorful.buttons.evaluateAll((nodes) =>
      nodes.map((node) => getComputedStyle(node).backgroundColor),
    );
    expect(new Set(colors).size).toBe(12);
    expect(await getChecked(page)).toEqual([false, false, true]);
    // Iris.
    expect(await getActive()).toEqual([10]);

    await colorful.buttons.nth(2).hover();
    await checkpoint('schemes-hover', root);
    await colorful.buttons.nth(2).click();
    await leave(page);
    await checkpoint('schemes-orange', root);
    expect(await getActive()).toEqual([2]);
    await standard.buttons.first().click();
    expect(await getChecked(page)).toEqual([false, true, false]);
    expect(await getActive()).toEqual([]);
    // The radio button of a section chooses its first theme.
    await colorful.label.click();
    expect(await getActive()).toEqual([0]);
    expect(await takeCalls(page)).toEqual([
      'onClick(orange)',
      'onClick(standard)',
      'onClick(strawberry)',
    ]);
    await setArgs(page, { activeScheme: 'peony' });
    await expect.poll(getActive).toEqual([11]);
  });

  test('themes of a user: their colors, tooltips of their actions', async ({
    openStory,
  }) => {
    const page = await openStory('components-themeschemes--basic');
    await addCustomThemes(page);
    await setArgs(page, { activeScheme: 'custom' });
    await handleArg(page, 'onEditCustom');
    await handleArg(page, 'onDeleteCustom');
    await handleArg(page, 'onCustomClick', 'customThemeIndex');
    await handleArg(page, 'onAddTheme');
    const root = getRoot(page);
    const { buttons } = getSection(page, 'Пользовательская тема');
    // For each of the two: the theme, edit, delete; then the one that adds.
    expect(await buttons.count()).toBe(7);
    await leave(page);
    await checkpoint('schemes-custom', root);
    const getOutline = (index: number) =>
      getStyle(buttons.nth(index).locator('xpath=..'), 'background-image');
    expect(await getOutline(0)).toBe('none');
    expect(await getOutline(3)).toContain('gradient');

    const tooltip = page.getByRole('tooltip');
    const looks: string[] = [];
    for (const [index, name] of [
      [1, 'Изменить'],
      [4, 'Изменить'],
      [5, 'Сбросить'],
    ] as const) {
      await buttons.nth(index).hover();
      await tooltip.getByText(name).waitFor();
      await checkpoint(`schemes-tooltip-${index}`, page.locator('body'));
      const content = tooltip.locator('span').first();
      looks.push(await getBackground(content));
      const [actionBox, contentBox] = await Promise.all([
        getBox(buttons.nth(index)),
        getBox(content),
      ]);
      expect(contentBox.x).toBeGreaterThan(actionBox.x + actionBox.width);
      expect(getCenter(contentBox).y).toBeCloseTo(getCenter(actionBox).y, -1);
      await leave(page);
      await tooltip.waitFor({ state: 'detached' });
    }
    // In the colors of the previewed theme or, as before the migration of
    // this component, all in the ones of the page.
    expect(looks[2]).toBe(looks[1]);
    if (looks[0] === looks[1]) {
      expect(looks[0]).toBe('rgb(49, 62, 98)');
    } else {
      expect(looks.slice(0, 2)).toEqual([
        'rgb(132, 204, 22)',
        'rgb(236, 72, 153)',
      ]);
    }

    await buttons.nth(1).click();
    await buttons.nth(5).click();
    await buttons.nth(0).click();
    const add = buttons.last();
    await add.hover();
    await checkpoint('schemes-add-hover', root);
    expect(await getStyle(add, 'outline-style')).toBe('solid');
    await page.mouse.down();
    await checkpoint('schemes-add-pressed', root);
    expect(await getStyle(add, 'transform')).not.toBe('none');
    await page.mouse.up();
    await leave(page);
    await settle(page);
    expect(await getOutline(0)).toContain('gradient');
    expect(await getOutline(3)).toBe('none');
    expect(await takeCalls(page)).toEqual([
      'onEditCustom(0)',
      'onDeleteCustom(1)',
      'onCustomClick(0)',
      'onAddTheme',
    ]);
  });

  test('light theme, a tablet, a phone', async ({ openStory }) => {
    const page = await openStory('components-themeschemes--basic', {
      theme: 'light',
    });
    await addCustomThemes(page);
    const [first, second] = [
      getSection(page, 'Пользовательская тема').label,
      getSection(page, 'Стандартная тема').label,
    ];
    for (const width of [1280, 1000, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await leave(page);
      await checkpoint(`schemes-light-${width}`, page.locator('body'));
      // The sections are columns on a tablet.
      expect((await getBox(second)).x > (await getBox(first)).x).toBe(
        width === 1000,
      );
    }
  });
});

describe('ThemeSwitcher', () => {
  /** In the header of a story; its layouts for other widths are hidden. */
  const getParts = (page: Page) => {
    const getItem = (mode: string) =>
      page.locator(`[data-test="theme-${mode}"]`).locator('visible=true');
    const list = getItem('light').locator('xpath=..');
    return {
      getItem,
      list,
      root: list.locator('xpath=..'),
      /** The circle under the chosen one. */
      circle: list.locator('xpath=./span'),
    };
  };

  test('the circle goes to the chosen one', async ({ openStory }) => {
    for (const theme of ['dark', 'light'] as const) {
      const page = await openStory('components-header--dashboard', {
        width: 1700,
        theme,
      });
      const { getItem, circle, root } = getParts(page);
      const getOffset = async (mode: string) => {
        await settle(page);
        return Math.abs(
          getCenter(await getBox(circle)).x -
            getCenter(await getBox(getItem(mode))).x,
        );
      };
      await leave(page);
      await checkpoint(`switcher-dark-${theme}`, root);
      expect(await getOffset('dark')).toBeLessThan(5);
      const icon = getItem('light').locator('path').first();
      const idle = await getStyle(icon, 'fill');
      for (const mode of ['light', 'system', 'dark']) {
        await getItem(mode).click();
        await leave(page);
        await checkpoint(`switcher-${mode}-${theme}-chosen`, root);
        expect(await getOffset(mode)).toBeLessThan(5);
        if (mode === 'light') {
          expect(await getStyle(icon, 'fill')).not.toBe(idle);
        }
      }
      expect(await getText(root)).toBe('');
    }
  });
});
