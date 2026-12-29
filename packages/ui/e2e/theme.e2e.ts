import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getStyle,
  getStyles,
  leave,
  settle,
  test,
  type OpenStory,
  type StoryTheme,
} from './harness';

const themes: StoryTheme[] = ['dark', 'light'];

interface Rgb {
  red: number;
  green: number;
  blue: number;
}

const parseColor = (color: string): Rgb => {
  const [red, green, blue] = color.match(/[\d.]+/g)!.map(Number);
  return { red, green, blue };
};

/** From 0, black, to 255, white. */
const getLightness = (color: string): number => {
  const { red, green, blue } = parseColor(color);
  return 0.299 * red + 0.587 * green + 0.114 * blue;
};

/** Runs the same steps in both themes. */
const inBothThemes = async <Result>(
  openStory: OpenStory,
  id: string,
  run: (page: Page, theme: StoryTheme) => Promise<Result>,
): Promise<Record<StoryTheme, Result>> => {
  const results: Result[] = [];
  for (const theme of themes) {
    results.push(await run(await openStory(id, { theme }), theme));
  }
  return { dark: results[0], light: results[1] };
};

describe('dark and light themes', () => {
  test('the page and the text on it', async ({ openStory }) => {
    const { dark, light } = await inBothThemes(
      openStory,
      'ui-components-typography--basic',
      async (page, theme) => {
        const root = page.locator('#storybook-root');
        await checkpoint(`typography-${theme}`, root);
        return {
          page: getLightness(
            await getStyle(page.locator('body'), 'background-color'),
          ),
          text: getLightness(
            await getStyle(root.locator('span, p, h1').first(), 'color'),
          ),
        };
      },
    );
    expect(dark.page).toBeLessThan(50);
    expect(dark.text).toBeGreaterThan(200);
    expect(light.page).toBeGreaterThan(200);
    expect(light.text).toBeLessThan(50);
  });

  test('Button: an accent of each theme, hover', async ({ openStory }) => {
    const { dark, light } = await inBothThemes(
      openStory,
      'ui-components-button--basic',
      async (page, theme) => {
        const button = page.getByRole('button');
        const idle = await getStyle(button, 'background-color');
        await checkpoint(`button-${theme}`, button);
        await button.hover();
        await checkpoint(`button-${theme}-hover`, button);
        return { idle, hover: await getStyle(button, 'background-color') };
      },
    );
    expect(light.idle).not.toBe(dark.idle);
    expect(light.hover).not.toBe(light.idle);
    expect(dark.hover).not.toBe(dark.idle);
  });

  test('outline Button: the label contrasts, hover', async ({ openStory }) => {
    const { dark, light } = await inBothThemes(
      openStory,
      'ui-components-button--primary-outline',
      async (page, theme) => {
        const button = page.getByRole('button');
        const label = button.locator('span');
        const idle = getLightness(await getStyle(label, 'color'));
        await checkpoint(`button-outline-${theme}`, button);
        await button.hover();
        await checkpoint(`button-outline-${theme}-hover`, button);
        const hover = getLightness(await getStyle(label, 'color'));
        const background = await getStyle(button, 'background-color');
        await leave(page);
        await settle(page);
        expect(getLightness(await getStyle(label, 'color'))).toBe(idle);
        return { idle, hover, background };
      },
    );
    expect(dark.idle).toBeGreaterThan(200);
    expect(light.idle).toBeLessThan(50);
    // White on the accent color in both: only the light one changes.
    expect(dark.hover).toBe(dark.idle);
    expect(light.hover).toBeGreaterThan(200);
    expect(light.background).toBe(dark.background);
  });

  test('TextField: hover and focus', async ({ openStory }) => {
    const { dark, light } = await inBothThemes(
      openStory,
      'ui-components-fields-text--start-icon',
      async (page, theme) => {
        const input = page.getByRole('textbox');
        const block = input.locator('..');
        const field = block.locator('..');
        const getLook = async () => {
          await settle(page);
          return {
            block: await getStyles(block, [
              'background-color',
              'border-top-color',
            ]),
            text: await getStyle(input, 'color'),
          };
        };
        const idle = await getLook();
        await checkpoint(`text-field-${theme}`, field);
        await block.hover();
        const hover = await getLook();
        await checkpoint(`text-field-${theme}-hover`, field);
        await input.click();
        await page.keyboard.type('text');
        const focus = await getLook();
        await checkpoint(`text-field-${theme}-focus`, field);
        return { idle, hover, focus };
      },
    );
    expect(getLightness(dark.idle.text)).toBeGreaterThan(200);
    expect(getLightness(light.idle.text)).toBeLessThan(50);
    [dark, light].forEach(({ idle, hover, focus }) => {
      expect(hover.block).not.toEqual(idle.block);
      expect(focus.block).not.toEqual(idle.block);
    });
    expect(light.idle.block).not.toEqual(dark.idle.block);
  });

  const compared: [
    name: string,
    id: string,
    getPart: (page: Page) => Locator,
  ][] = [
    [
      'Checkbox',
      'ui-components-checkbox--basic',
      (page) => page.locator('label span').first(),
    ],
    [
      'Switch',
      'ui-components-switch--label',
      (page) => page.locator('label').first(),
    ],
    [
      'Tab',
      'ui-components-tab-item--basic',
      (page) => page.getByRole('button'),
    ],
    [
      'SwitcherSelect',
      'ui-components-switcherselect--basic',
      (page) => page.getByRole('group'),
    ],
    [
      'Accordion',
      'ui-components-accordion--basic',
      (page) => page.getByRole('button').locator('..'),
    ],
  ];
  compared.forEach(([name, id, getPart]) => {
    test(`${name}: idle, hovered, clicked`, async ({ openStory }) => {
      const { dark, light } = await inBothThemes(
        openStory,
        id,
        async (page, theme) => {
          const part = getPart(page);
          const root = page.locator('#storybook-root');
          const slug = `${name.toLowerCase()}-${theme}`;
          await checkpoint(slug, root);
          // Of the part and everything in it, pseudo-elements included.
          const colors = await part.evaluate((element) =>
            [element, ...element.querySelectorAll('*')]
              .flatMap((node) =>
                [null, '::before', '::after'].map((pseudo) =>
                  getComputedStyle(node, pseudo),
                ),
              )
              .map(({ color, backgroundColor, borderTopColor }) =>
                [color, backgroundColor, borderTopColor].join(' '),
              ),
          );
          await part.hover();
          await checkpoint(`${slug}-hover`, root);
          await part.click();
          await leave(page);
          await checkpoint(`${slug}-clicked`, root);
          return colors;
        },
      );
      expect(light).toHaveLength(dark.length);
      expect(light).not.toEqual(dark);
    });
  });

  test('Modal and its backdrop, in the portal', async ({ openStory }) => {
    const { dark, light } = await inBothThemes(
      openStory,
      'ui-components-modal--auth',
      async (page, theme) => {
        const dialog = page.getByRole('dialog');
        await checkpoint(`modal-${theme}`, dialog.locator('..'));
        return {
          window: getLightness(await getStyle(dialog, 'background-color')),
          title: getLightness(
            await getStyle(page.getByText('Авторизация'), 'color'),
          ),
        };
      },
    );
    expect(dark.window).toBeLessThan(dark.title);
    expect(light.window).toBeGreaterThan(light.title);
    expect(light.window).toBeGreaterThan(dark.window);
  });

  test('Tooltip, in the portal', async ({ openStory }) => {
    const { dark, light } = await inBothThemes(
      openStory,
      'ui-components-tooltip--basic',
      async (page, theme) => {
        await page.getByRole('button').hover();
        const tooltip = page.getByRole('tooltip');
        await tooltip.waitFor();
        await checkpoint(`tooltip-${theme}`, tooltip);
        const block = tooltip.locator('span').first();
        return {
          block: await getStyle(block, 'background-color'),
          text: await getStyle(block.locator('span, p').first(), 'color'),
        };
      },
    );
    expect(light.block).not.toBe(dark.block);
    expect(light.text).not.toBe(dark.text);
  });
});
