import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import { createLongAnswer } from '../src/tests/long-answer';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getStyles,
  getText,
  handleArg,
  hasFocus,
  holdTimeouts,
  leave,
  setArgs,
  settle,
  stopWhen,
  takeCalls,
  test,
  type OpenStory,
  type OpenStoryOptions,
} from './harness';

const phone = { width: 375, height: 800 };
const touchPhone = { ...phone, touch: true };
const transparent = 'rgba(0, 0, 0, 0)';

const item = (name: string) => `components-message-item--${name}`;

/** Chunks of their own: the highlighting of code and the formulas. */
const waitForChunks = async (page: Page, formulas = 0) => {
  await page.waitForFunction(
    (count) =>
      [...document.querySelectorAll('[data-codeblock] pre code')].every(
        (code) => code.matches('[data-highlighted]'),
      ) && document.querySelectorAll('.katex').length >= count,
    formulas,
  );
  await settle(page);
};

const openMessage = async (
  openStory: OpenStory,
  story: string,
  options?: OpenStoryOptions & { formulas?: number },
) => {
  const page = await openStory(item(story), options);
  await waitForChunks(page, options?.formulas);
  return page;
};

const getContent = (page: Page, index = 0) =>
  page.locator('[data-message-content]').nth(index);

const getIcon = (locator: Locator) =>
  locator.locator('svg').first().innerHTML();

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

describe('code', () => {
  const getParts = (page: Page) => {
    // Storybook has a code block of its own on the page.
    const code = page.locator('#storybook-root pre code').first();
    const block = code.locator('xpath=ancestor::pre[1]/../../..');
    const head = block.locator('xpath=./div[1]');
    const foot = block.locator('xpath=./div[3]');
    return {
      code,
      block,
      head,
      foot,
      copy: head.getByRole('button'),
      copyBelow: foot.getByRole('button'),
    };
  };

  test('the head with the language, the look in both themes', async ({
    openStory,
  }) => {
    for (const theme of ['dark', 'light'] as const) {
      const page = await openMessage(openStory, 'multiline-code', { theme });
      const { block, head, code, foot } = getParts(page);
      await checkpoint(`code-${theme}`, block);
      expect(await getText(head)).toBe('javascript');
      expect(await getText(foot)).toBe('');
      // A dark island in the light theme too.
      expect(await getStyle(code, 'background-color')).toBe('rgb(13, 18, 32)');
      // The colors of the highlighting (the theme of the story) win.
      expect(await getStyle(code, 'color')).toBe('rgb(161, 161, 154)');
      const [blockBox, contentBox] = await Promise.all([
        getBox(block),
        getBox(getContent(page)),
      ]);
      expect(blockBox.width).toBe(contentBox.width);
    }
  });

  test('copy: hover, a check mark for a second', async ({ openStory }) => {
    const page = await openMessage(openStory, 'long-multiline-code');
    await handleArg(page, 'onCodeCopy');
    const { copy, copyBelow, block } = getParts(page);
    const idle = await getStyles(copy, ['background-color', 'color']);
    expect(idle['background-color']).toBe(transparent);
    await copy.hover();
    await checkpoint('code-copy-hover', block);
    const hovered = await getStyles(copy, ['background-color', 'color']);
    expect(hovered['background-color']).not.toBe(transparent);
    expect(hovered.color).not.toBe(idle.color);

    const icon = await getIcon(copy);
    const release = await holdTimeouts(page, 1000);
    await copy.click();
    await leave(page);
    await checkpoint('code-copied', block);
    expect(await getIcon(copy)).not.toBe(icon);
    // The one under the code has a state of its own.
    expect(await getIcon(copyBelow)).toBe(icon);
    expect(await getStyle(copy, 'cursor')).toBe('default');
    // Not twice in a row.
    await copy.click();
    const calls = await takeCalls(page);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('onCodeCopy(import { readFile, writeFile }');
    await release();
    await expect.poll(() => getIcon(copy)).toBe(icon);
    await copyBelow.click();
    expect(await takeCalls(page)).toEqual(calls);
  });

  test('keyboard: the outline of the copy buttons', async ({ openStory }) => {
    const page = await openMessage(openStory, 'multiline-code');
    const { copy, copyBelow, block } = getParts(page);
    await page.keyboard.press('Tab');
    expect(await hasFocus(copy)).toBe(true);
    await checkpoint('code-copy-focus', block);
    expect(await getStyle(copy, 'outline-style')).toBe('solid');
    await page.keyboard.press('Tab');
    expect(await hasFocus(copyBelow)).toBe(true);
    expect(await getStyle(copy, 'outline-style')).toBe('none');
  });

  test('long lines scroll under a head and a foot that stay', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'long-multiline-code');
    const { code, block, head, foot, copyBelow } = getParts(page);
    const getLeft = () => code.evaluate(({ scrollLeft }) => scrollLeft);
    const [headBox, footBox] = [await getBox(head), await getBox(foot)];
    await code.hover({ position: { x: 50, y: 50 } });
    await page.mouse.wheel(120, 0);
    await settle(page);
    expect(await getLeft()).toBe(120);
    await leave(page);
    await checkpoint('code-scrolled', block);
    expect(await getBox(head)).toEqual(headBox);
    expect(await getBox(foot)).toEqual(footBox);
    expect((await getBox(copyBelow)).y).toBeGreaterThan(
      (await getBox(code)).y + (await getBox(code)).height,
    );
    await code.hover({ position: { x: 50, y: 50 } });
    await page.mouse.wheel(5000, 0);
    await settle(page);
    await leave(page);
    await checkpoint('code-scrolled-end', block);
    expect(
      await code.evaluate(
        ({ scrollLeft, scrollWidth, clientWidth }) =>
          scrollWidth - clientWidth - scrollLeft,
      ),
    ).toBeLessThanOrEqual(1);
  });

  test('smaller text on a tablet and a phone, no scrollbar on touch', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'long-multiline-code');
    const { code, block } = getParts(page);
    const sizes: string[] = [];
    for (const width of [1280, 800, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await checkpoint(`code-${width}`, block);
      sizes.push(await getStyle(code, 'font-size'));
    }
    expect(new Set(sizes).size).toBeGreaterThan(1);
    const getScrollbar = (locator: Locator) =>
      locator.evaluate(
        (node) => (node as HTMLElement).offsetHeight - node.clientHeight,
      );
    expect(await getScrollbar(code)).toBeGreaterThan(0);

    const touch = await openMessage(
      openStory,
      'long-multiline-code',
      touchPhone,
    );
    await checkpoint('code-touch', touch.locator('body'));
    expect(await getScrollbar(getParts(touch).code)).toBe(0);
  });

  test('before the chunk of the highlighting: white text', async ({
    openStory,
  }) => {
    // No code in it, so the chunk isn't loaded yet; now it doesn't come.
    const page = await openStory(item('assistant'));
    let respond = () => {};
    const pending = new Promise<void>((resolve) => {
      respond = resolve;
    });
    await page.route('**/*.js', async (route) => {
      await pending;
      await route.continue();
    });
    await setArgs(page, {
      children: '```ts\nconst answer = 42;\nconst other = 43;\n```',
    });
    const { code, block } = getParts(page);
    await code.waitFor();
    await checkpoint('code-before-chunk', block);
    expect(await code.getAttribute('data-highlighted')).toBeNull();
    expect(await getStyle(code, 'color')).toBe('rgb(255, 255, 255)');
    respond();
    await waitForChunks(page);
    await checkpoint('code-after-chunk', block);
    expect(await code.locator('span').count()).toBeGreaterThan(0);
  });

  test('without highlighting: the look of the library alone', async ({
    openStory,
  }) => {
    for (const options of [{}, { ...touchPhone, theme: 'light' }] as const) {
      const page = await openStory(item('long-multiline-code'), options);
      await setArgs(page, {
        children: `Без подсветки:\n\`\`\`nohighlight\n${'Очень длинная строка. '.repeat(20)}\nВторая\n\`\`\``,
      });
      const { code, block, head } = getParts(page);
      await expect.poll(() => getText(head)).toBe('nohighlight');
      // The one before the chunk of the highlighting has its last line in a
      // `div`.
      await expect.poll(() => code.locator('div').count()).toBe(0);
      const name = 'theme' in options ? 'phone' : 'desktop';
      await checkpoint(`code-plain-${name}`, block);
      expect(
        await getStyles(code, ['background-color', 'overflow-x', 'display']),
      ).toEqual({
        'background-color': 'rgb(13, 18, 32)',
        'overflow-x': 'auto',
        display: 'block',
      });
      await code.evaluate((node) => {
        node.scrollLeft = 100;
      });
      await checkpoint(`code-plain-${name}-scrolled`, block);
      expect(await code.evaluate(({ scrollLeft }) => scrollLeft)).toBe(100);
    }
  });

  test('a colored message: a white head, the accent in it', async ({
    openStory,
  }) => {
    for (const theme of ['dark', 'light'] as const) {
      const page = await openMessage(openStory, 'basic', {
        theme,
        height: 1900,
      });
      await leave(page);
      await checkpoint(`answer-code-${theme}`, page.locator('body'));
      const { head, copy } = getParts(page);
      const purple = await getStyle(copy, 'color');
      await copy.hover();
      await checkpoint(`answer-code-hover-${theme}`, getParts(page).block);
      expect(await getStyle(copy, 'color')).toBe(purple);
      expect(await getStyle(head.locator('span').first(), 'color')).toBe(
        purple,
      );
      expect(await page.locator('#storybook-root pre code').count()).toBe(5);
    }
  });

  test('inline code in every color of a message', async ({ openStory }) => {
    const page = await openMessage(openStory, 'inline-code');
    const code = getContent(page).locator('p code');
    const looks: string[] = [];
    for (const color of ['default', 'green']) {
      await setArgs(page, { color });
      await checkpoint(`code-inline-${color}`, getContent(page));
      looks.push(await getStyle(code, 'background-color'));
    }
    expect(looks[0]).not.toBe(transparent);
    expect(await getText(code)).toBe('console.log("Hello, World!");');
  });

  test('without a message around it', async ({ openStory }) => {
    const page = await openStory(
      'components-message-components-messagemultilinecodecontent--basic',
    );
    await waitForChunks(page);
    await checkpoint('code-content', page.locator('body'));
    // The language is guessed.
    expect(
      await page.locator('#storybook-root code span').count(),
    ).toBeGreaterThan(3);
  });
});

describe('tables', () => {
  test('one line between cells, round corners', async ({ openStory }) => {
    const page = await openMessage(openStory, 'table');
    const table = page.getByRole('table');
    await checkpoint('table', table);
    expect(await getStyle(table, 'border-top-left-radius')).not.toBe('0px');
    const lines = await page.getByRole('row').evaluateAll((rows) =>
      rows.map((row) =>
        [...row.children].map((cell) => {
          const style = getComputedStyle(cell);
          return ['top', 'right', 'bottom', 'left']
            .filter(
              (side) =>
                parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0,
            )
            .join(' ');
        }),
      ),
    );
    // The lines of the table itself are around, the ones of the cells inside.
    expect(lines).toEqual([
      ['right', 'right', ''],
      ['top right bottom', 'top right bottom', 'top bottom'],
      ['right bottom', 'right bottom', 'bottom'],
      ['right', 'right', ''],
    ]);
    const [head, cell] = await Promise.all([
      getStyle(page.getByRole('columnheader').first(), 'background-color'),
      getStyle(page.getByRole('cell').first(), 'background-color'),
    ]);
    expect(head).not.toBe(cell);
  });

  test('a wide one scrolls in its message, shadows at the ends', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'wide-table');
    const content = getContent(page);
    const scroller = content.locator('xpath=..');
    const frame = scroller.locator('xpath=..');
    const cell = page.getByRole('cell', { name: 'GPT-4o' });
    /** The sides that have a shadow. */
    const getShadows = async () => {
      await settle(page);
      return scroller.evaluate((node) =>
        [...(node.nextElementSibling?.children ?? [])]
          .map((shadow) => getComputedStyle(shadow.firstElementChild ?? shadow))
          .filter(({ opacity }) => opacity === '1')
          .map(({ backgroundImage }) =>
            backgroundImage.includes('to left') ? 'left' : 'right',
          )
          .sort(),
      );
    };
    const start = await getBox(cell);
    await leave(page);
    await checkpoint('table-wide', frame);
    expect(await getShadows()).toEqual(['right']);

    await cell.hover();
    await page.mouse.wheel(60, 0);
    await settle(page);
    expect((await getBox(cell)).x).toBeCloseTo(start.x - 60, 0);
    await leave(page);
    await checkpoint('table-wide-scrolled', frame);
    expect(await getShadows()).toEqual(['left', 'right']);

    await content.hover();
    await page.mouse.wheel(5000, 0);
    await leave(page);
    await checkpoint('table-wide-end', frame);
    expect(await getShadows()).toEqual(['left']);

    // Fits a wider column: no shadows at all.
    await page
      .locator('#storybook-root > div')
      .first()
      .evaluate((node) => {
        (node as HTMLElement).style.maxWidth = 'none';
      });
    await checkpoint('table-wide-fits', frame);
    expect(await getShadows()).toEqual([]);
  });

  test('light theme, a phone', async ({ openStory }) => {
    const page = await openMessage(openStory, 'wide-table', {
      ...touchPhone,
      theme: 'light',
    });
    await checkpoint('table-light', page.locator('body'));
    expect((await getBox(page.getByRole('table'))).width).toBeGreaterThan(
      phone.width,
    );
  });
});

describe('the elements of the text', () => {
  test('every node in every color of a message', async ({ openStory }) => {
    for (const theme of ['dark', 'light'] as const) {
      const page = await openMessage(openStory, 'markdown-nodes', {
        theme,
        height: 1100,
      });
      const quotes: string[] = [];
      for (const [index, color] of ['default', 'green', 'purple'].entries()) {
        const content = getContent(page, index);
        await content.scrollIntoViewIfNeeded();
        await checkpoint(`nodes-${color}-${theme}`, content);
        quotes.push(
          await getStyle(content.locator('blockquote'), 'border-left-color'),
        );
      }
      expect(quotes[0]).not.toBe(quotes[1]);
      expect(quotes[1]).toBe(quotes[2]);
    }
  });

  test('a phone: the same nodes', async ({ openStory }) => {
    const page = await openMessage(openStory, 'markdown-nodes', {
      ...touchPhone,
      height: 1300,
    });
    await checkpoint('nodes-phone', getContent(page));
    expect(
      await getContent(page).evaluate(
        ({ scrollWidth, clientWidth }) => scrollWidth - clientWidth,
      ),
    ).toBe(0);
  });

  test('selected text has the colors of its message', async ({ openStory }) => {
    const page = await openMessage(openStory, 'markdown-nodes', {
      height: 1100,
    });
    const looks: string[] = [];
    for (const [index, color] of ['default', 'green', 'purple'].entries()) {
      const content = getContent(page, index);
      await content.scrollIntoViewIfNeeded();
      await content.evaluate((node) => {
        window.getSelection()!.selectAllChildren(node);
      });
      await checkpoint(`nodes-selected-${color}`, content);
      looks.push(
        JSON.stringify(
          await getStyles(
            content.locator('h1').first(),
            ['background-color', 'color'],
            '::selection',
          ),
        ),
      );
    }
    expect(new Set(looks).size).toBe(3);

    const user = await openStory(item('user'));
    const text = user.getByText('Привет бот');
    await text.evaluate((node) => {
      window.getSelection()!.selectAllChildren(node);
    });
    await checkpoint('user-selected', getContent(user));
    expect(await getStyle(text, 'background-color', '::selection')).not.toBe(
      transparent,
    );
  });

  test('headings: six sizes, the same on a phone', async ({ openStory }) => {
    const page = await openMessage(openStory, 'title');
    await checkpoint('titles', getContent(page));
    const sizes = await page
      .getByRole('heading')
      .evaluateAll((nodes) =>
        nodes.map((node) => parseFloat(getComputedStyle(node).fontSize)),
      );
    expect(sizes).toHaveLength(6);
    expect([...sizes].sort((a, b) => b - a)).toEqual(sizes);
    expect(new Set(sizes).size).toBe(6);
    await page.setViewportSize(phone);
    await checkpoint('titles-phone', getContent(page));
  });

  test('lists: the markers, the indents, the next line under the text', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'list');
    const content = getContent(page);
    await checkpoint('list-dots', content);
    const items = page.getByRole('listitem');
    expect(await getStyle(items.first(), 'content', '::before')).toBe('"•"');
    const getX = async (index: number) => (await getBox(items.nth(index))).x;
    expect(await getX(3)).toBeGreaterThan((await getX(2)) + 10);
    expect(await getX(5)).toBe(await getX(2));

    const numbers = await openMessage(openStory, 'number-list');
    await checkpoint('list-numbers', getContent(numbers));
    const first = numbers.getByRole('listitem').first();
    expect(await getStyle(first, 'content', '::before')).toContain('counter');
    const marker = await getStyles(first, ['width', 'text-align'], '::before');
    expect(marker['text-align']).toBe('right');
    // The number is in the padding of the item.
    expect(parseFloat(await getStyle(first, 'padding-left'))).toBeGreaterThan(
      parseFloat(marker.width),
    );
    await numbers.setViewportSize(phone);
    await checkpoint('list-numbers-phone', getContent(numbers));
  });

  test('bold, italic, a link: target, focus, visited look', async ({
    openStory,
  }) => {
    const bold = await openMessage(openStory, 'bold');
    await checkpoint('bold', getContent(bold));
    expect(
      await getStyle(bold.getByText('жирного текста'), 'font-weight'),
    ).toBe('700');
    const italic = await openMessage(openStory, 'italic');
    await checkpoint('italic', getContent(italic));
    expect(
      await getStyle(italic.getByText('курсивного текста'), 'font-style'),
    ).toBe('italic');

    const page = await openMessage(openStory, 'link');
    const link = page.getByRole('link', { name: 'ссылки' });
    await link.hover();
    await checkpoint('link-hover', getContent(page));
    expect(await getStyles(link, ['cursor', 'text-decoration-line'])).toEqual({
      cursor: 'pointer',
      'text-decoration-line': 'underline',
    });
    expect(await link.getAttribute('target')).toBe('_blank');
    expect(await link.getAttribute('rel')).toBe('noopener noreferrer');
    await leave(page);
    await page.keyboard.press('Tab');
    expect(await hasFocus(link)).toBe(true);
    await checkpoint('link-focus', getContent(page));
  });

  test('line feeds in a paragraph stay', async ({ openStory }) => {
    const page = await openMessage(openStory, 'one-line-feed-text');
    await checkpoint('line-feeds', getContent(page));
    const paragraphs = getContent(page).locator('p');
    expect(await paragraphs.count()).toBe(2);
    const [first, second] = [
      await getBox(paragraphs.first()),
      await getBox(paragraphs.last()),
    ];
    // Four lines in both.
    expect(first.height).toBeCloseTo(second.height, 0);
    expect(first.height).toBeGreaterThan(80);
  });

  test('formulas, tasks, footnotes', async ({ openStory }) => {
    for (const theme of ['dark', 'light'] as const) {
      const page = await openMessage(openStory, 'markdown-edge-cases', {
        theme,
        formulas: 4,
        height: 900,
      });
      await checkpoint(`edge-cases-${theme}`, getContent(page));
      const tasks = page.getByRole('checkbox');
      expect(await tasks.first().isChecked()).toBe(true);
      expect(await tasks.last().isChecked()).toBe(false);
      const task = tasks.first().locator('xpath=..');
      expect(await getStyle(task, 'content', '::before')).toBe('none');
      // A formula of its own is in the middle.
      const formula = page.locator('.katex-display');
      const [formulaBox, itemBox] = await Promise.all([
        getBox(formula.locator('.katex-html')),
        getBox(formula.locator('xpath=ancestor::li')),
      ]);
      expect(getCenter(formulaBox).x).toBeGreaterThan(
        getCenter(itemBox).x - 60,
      );
      expect(await getText(page.locator('cite'))).toBe('Источник цитаты');
    }
  });
});

describe('the corpus', () => {
  const open = async (openStory: OpenStory, options: OpenStoryOptions) => {
    const page = await openStory(
      'components-message-markdown-corpus--markdown-corpus',
      options,
    );
    // Twelve formulas of one section and a few of others.
    await waitForChunks(page, 12);
    return page;
  };
  const checkSections = async (page: Page, name: string) => {
    const sections = page.locator('section[data-case]');
    expect(await sections.count()).toBe(12);
    for (const section of await sections.all()) {
      await section.scrollIntoViewIfNeeded();
      const id = await section.getAttribute('data-case');
      await checkpoint(`corpus-${id}-${name}`, section);
      // Nothing is wider than the message, but what scrolls inside it.
      expect(
        await section.evaluate(
          ({ scrollWidth, clientWidth }) => scrollWidth - clientWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
  };

  (['dark', 'light'] as const).forEach((theme) => {
    test(
      `${theme}: every section`,
      { timeout: 90_000 },
      async ({ openStory }) => {
        const page = await open(openStory, {
          theme,
          args: `mode:${theme}`,
          height: 900,
        });
        await checkSections(page, theme);
      },
    );
  });

  test('a phone: every section', { timeout: 90_000 }, async ({ openStory }) => {
    const page = await open(openStory, { ...touchPhone, height: 1000 });
    await checkSections(page, 'phone');
  });

  test("purple, and as a user's message: not parsed", async ({ openStory }) => {
    const purple = await openStory(
      'components-message-markdown-corpus--markdown-corpus',
      { args: 'color:purple;caseId:html-and-code' },
    );
    await waitForChunks(purple);
    await checkpoint('corpus-purple', purple.locator('body'));

    const user = await openStory(
      'components-message-markdown-corpus--markdown-corpus',
      { args: 'variant:user;caseId:documents', height: 1000 },
    );
    await checkpoint('corpus-user', user.locator('body'));
    expect(await getText(getContent(user))).toContain('```doc # Договор');
    expect(await user.getByRole('heading').count()).toBe(0);
  });

  test('a document: its frame, its copy button', async ({ openStory }) => {
    const page = await openStory(
      'components-message-markdown-corpus--markdown-corpus',
      { args: 'caseId:documents' },
    );
    await page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write']);
    const frame = page
      .getByRole('heading', { name: 'Договор' })
      .locator('xpath=ancestor::*[@data-codeblock]/..');
    const button = frame.getByRole('button');
    expect(await getText(button)).toBe('Копировать');
    await leave(page);
    await settle(page);
    expect(await getStyle(button, 'opacity')).toBe('0.7');
    await button.hover();
    await checkpoint('document-copy-hover', frame);
    expect(await getStyle(button, 'opacity')).toBe('1');

    const release = await holdTimeouts(page, 2000);
    await button.click();
    await frame.getByText('✓').waitFor();
    await leave(page);
    await checkpoint('document-copied', frame);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      '1.2. Стоимость 100$ в месяц и 200$ разово.',
    );
    await release();
    await frame.getByText('Копировать').waitFor();
  });
});

describe('images', () => {
  test('of the text: as wide as they are asked to be', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'image');
    const image = getContent(page).locator('img');
    await checkpoint('image', getContent(page));
    const box = await getBox(image);
    expect(box.width).toBe(box.height);
    expect(await getStyle(image, 'cursor')).toBe('default');
    expect(
      await getStyle(image.locator('xpath=..'), 'border-top-left-radius'),
    ).not.toBe('0px');
    await page.setViewportSize({ width: 280, height: 800 });
    await checkpoint('image-narrow', page.locator('body'));

    const alone = await openMessage(openStory, 'markdown-image');
    await checkpoint('image-alone', getContent(alone));
  });

  test('a grid: four in a row, the buttons under the mouse only', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'midjourney-images');
    const images = page.getByRole('img', { name: 'MJ Image' });
    const grid = images.first().locator('xpath=../..');
    const getButtons = (index: number) =>
      images.nth(index).locator('xpath=following-sibling::div');
    const boxes = await Promise.all((await images.all()).map(getBox));
    expect(new Set(boxes.map(({ y }) => y)).size).toBe(1);
    expect(new Set(boxes.map(({ width }) => Math.round(width))).size).toBe(1);
    await leave(page);
    await checkpoint('images-idle', grid);
    expect(await getStyle(getButtons(0), 'opacity')).toBe('0');
    await images.first().hover({ position: { x: 20, y: 20 } });
    await checkpoint('images-hover', grid);
    expect(await getStyle(getButtons(0), 'opacity')).toBe('1');
    expect(await getStyle(getButtons(1), 'opacity')).toBe('0');
    expect(await getStyle(images.first(), 'cursor')).toBe('pointer');

    // In the corner, a row; a column on a narrow image.
    const wide = getButtons(0).getByRole('button');
    const narrow = getButtons(3).getByRole('button');
    const idle = await getStyle(wide.first(), 'background-color');
    await wide.first().hover();
    await checkpoint('images-button-hover', grid);
    expect(await getStyle(wide.first(), 'background-color')).not.toBe(idle);
    const rows = await Promise.all((await wide.all()).map(getBox));
    expect(new Set(rows.map(({ y }) => y)).size).toBe(1);
    await images.nth(3).hover({ position: { x: 20, y: 20 } });
    await checkpoint('images-column-hover', grid);
    const column = await Promise.all((await narrow.all()).map(getBox));
    expect(new Set(column.map(({ x }) => x)).size).toBe(1);
    // The space between the buttons belongs to the image.
    expect(
      await images.first().evaluate((node) => {
        const { x, y, width } = node.getBoundingClientRect();
        return document.elementFromPoint(x + width / 2, y + 40) === node;
      }),
    ).toBe(true);
  });

  test('a phone: two in a row, the buttons are always shown', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'midjourney-images', touchPhone);
    const images = page.getByRole('img', { name: 'MJ Image' });
    await checkpoint('images-phone', page.locator('body'));
    const boxes = await Promise.all((await images.all()).map(getBox));
    expect(new Set(boxes.map(({ x }) => x)).size).toBe(2);
    expect(
      await getStyle(
        images.first().locator('xpath=following-sibling::div'),
        'opacity',
      ),
    ).toBe('1');
  });

  test('an upscaled one: arrows at its four sides', async ({ openStory }) => {
    const page = await openMessage(openStory, 'midjourney-upscale-image');
    const image = page.getByRole('img', { name: 'MJ Image' });
    const buttons = image
      .locator('xpath=following-sibling::div')
      .getByRole('button');
    await image.hover({ position: { x: 100, y: 100 } });
    await checkpoint('image-upscaled-hover', image.locator('xpath=..'));
    expect(await buttons.count()).toBe(5);
    const center = getCenter(await getBox(image));
    const [left, right, top, bottom] = await Promise.all(
      (await buttons.all())
        .slice(0, 4)
        .map(async (button) => getCenter(await getBox(button))),
    );
    expect(left.x).toBeLessThan(center.x - 100);
    expect(right.x).toBeGreaterThan(center.x + 100);
    expect(top.y).toBeLessThan(center.y - 100);
    expect(bottom.y).toBeGreaterThan(center.y + 100);
    await buttons.nth(1).hover();
    await checkpoint('image-arrow-hover', image.locator('xpath=..'));
  });

  test('in progress: a badge, no buttons', async ({ openStory }) => {
    const page = await openMessage(openStory, 'midjourney-images-progress');
    const image = page.getByRole('img', { name: 'MJ Image' });
    await image.hover();
    await checkpoint('image-progress', getContent(page));
    expect(await getStyle(image, 'cursor')).toBe('progress');
    expect(await image.locator('xpath=following-sibling::*').count()).toBe(0);
    expect(await getText(page.getByText('69%').first())).toBe('69%');
  });

  test('a skeleton of its size until it is loaded', async ({ openStory }) => {
    const page = await openStory(item('midjourney-fetch-image'), {
      offline: true,
    });
    // By the attribute: a hidden one has no role.
    const image = page.locator('img[alt="MJ Image"]');
    await image.waitFor();
    await checkpoint('image-fetched', getContent(page));
    const loaded = await getBox(image);
    const frame = getContent(page).locator('xpath=./div[1]');

    // Another picture, one that doesn't come.
    let respond = () => {};
    await page.route('https://pictures.test/**', async (route) => {
      await new Promise<void>((resolve) => {
        respond = resolve;
      });
      await route.abort();
    });
    await page.evaluate(() => {
      const id = new URLSearchParams(window.location.search).get('id')!;
      const args = window.__STORYBOOK_PREVIEW__.storyStoreValue.args.get(id);
      const children = args.children as {
        props: { children: { props: object }[] };
      };
      const [picture, ...rest] = children.props.children;
      window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
        storyId: id,
        updatedArgs: {
          children: {
            ...children,
            props: {
              children: [
                {
                  ...picture,
                  props: {
                    ...picture.props,
                    src: 'https://pictures.test/1.png',
                  },
                },
                ...rest,
              ],
            },
          },
        },
      });
    });
    await image.waitFor({ state: 'hidden' });
    await checkpoint('image-skeleton', getContent(page));
    expect(await image.isVisible()).toBe(false);
    expect((await getBox(frame)).height).toBeCloseTo(loaded.height, -1);
    respond();
    // Nothing came: no skeleton either.
    await expect
      .poll(() => frame.evaluate((node) => node.clientHeight))
      .toBe(0);

    const big = await openStory(item('midjourney-big-image'), {
      offline: true,
    });
    await checkpoint('image-big', getContent(big));
  });
});

describe('reasoning', () => {
  const getParts = (page: Page, text: string) => {
    const button = page.getByRole('button', { name: text });
    const root = button.locator('xpath=../..');
    return {
      root,
      button,
      arrow: button.locator('svg').last(),
      wrapper: root.locator('xpath=./div[2]'),
    };
  };
  const turned = 'matrix(-1, 0, 0, -1, 0, 0)';

  test('a click opens and closes it', async ({ openStory }) => {
    const page = await openMessage(openStory, 'reasoning');
    const { button, arrow, wrapper, root } = getParts(page, 'Думал 41 секунду');
    const title = page.getByRole('heading').first();
    await leave(page);
    await checkpoint('reasoning-closed', page.locator('body'));
    expect(await wrapper.count()).toBe(0);
    const { y } = await getBox(title);
    const idle = await getStyles(button, ['background-color', 'color']);
    await button.hover();
    await checkpoint('reasoning-hover', root);
    const hovered = await getStyles(button, ['background-color', 'color']);
    expect(hovered['background-color']).not.toBe(idle['background-color']);
    expect(hovered.color).not.toBe(idle.color);

    await button.click();
    await wrapper.waitFor();
    await leave(page);
    await checkpoint('reasoning-open', page.locator('body'));
    expect(await getStyle(arrow, 'transform')).toBe(turned);
    const { height } = await getBox(wrapper);
    expect(height).toBeGreaterThan(100);
    // The text below moves by the height of the opened one.
    expect((await getBox(title)).y).toBeCloseTo(y + height, 0);

    await button.click();
    await wrapper.waitFor({ state: 'detached' });
    await leave(page);
    await checkpoint('reasoning-closed-again', page.locator('body'));
    expect((await getBox(title)).y).toBeCloseTo(y, 0);
    expect(await getStyle(arrow, 'transform')).not.toBe(turned);
  });

  test('keyboard: focus, Enter; light theme, a phone', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'reasoning', {
      ...phone,
      theme: 'light',
    });
    const { button, wrapper, root } = getParts(page, 'Думал 41 секунду');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect(await hasFocus(button)).toBe(true);
    await checkpoint('reasoning-focus', root);
    expect(await getStyle(button, 'outline-style')).toBe('solid');
    await page.keyboard.press('Enter');
    await wrapper.waitFor();
    await checkpoint('reasoning-open-phone', page.locator('body'));
    expect((await getBox(wrapper)).width).toBeLessThanOrEqual(phone.width - 32);
  });

  test('search results: cards with a hover look, long texts fade', async ({
    openStory,
  }) => {
    const page = await openMessage(openStory, 'reasoning');
    const { button, wrapper } = getParts(page, 'Нашел 25 результатов');
    await button.click();
    await wrapper.waitFor();
    await leave(page);
    await checkpoint('search-results', page.locator('body'));
    const cards = wrapper.getByRole('listitem');
    expect(await cards.count()).toBe(2);
    const second = cards.nth(1);
    const link = second.getByRole('link');
    expect(await link.getAttribute('href')).toBe('https://www.bing.com');
    // The link covers its card.
    expect(await getBox(link)).toEqual(await getBox(second));

    const text = second.locator('p').last();
    const idle = {
      card: await getBackground(second),
      text: await getStyle(text, 'color'),
    };
    await second.hover();
    await checkpoint('search-results-hover', wrapper);
    expect(await getBackground(second)).not.toBe(idle.card);
    expect(await getStyle(text, 'color')).not.toBe(idle.text);
    expect(await getBackground(cards.first())).toBe(idle.card);
    // The story waits for the answer.
    expect(await getStyle(link, 'cursor')).toBe('not-allowed');

    const clipped = text.locator('xpath=ancestor::div[@data-has-overflow]');
    expect(await clipped.getAttribute('data-has-overflow')).toBe('true');
    expect(await getStyle(clipped, 'mask-image')).toContain('gradient');
    expect((await getBox(clipped)).height).toBeLessThan(90);
  });

  test('pending: open, not a button yet, a loader', async ({ openStory }) => {
    const page = await openStory(item('reasoning-pending'));
    const { button, root } = getParts(page, 'Думаю...');
    expect(await button.isDisabled()).toBe(true);
    const idle = await getBackground(button);
    await button.hover({ force: true });
    await checkpoint('reasoning-pending', page.locator('body'));
    expect(await getBackground(button)).toBe(idle);
    expect(await getStyle(button, 'cursor')).toBe('default');
    expect(await root.locator('svg').count()).toBe(2);
  });

  /**
   * The parts of the reasoning story with other props: its render function
   * runs in a component of its own, in the message of another story.
   */
  const renderPart = (
    page: Page,
    index: number,
    props: Record<string, unknown>,
    inner?: Record<string, unknown>,
  ) =>
    page.evaluate(
      async ([childIndex, outerProps, innerProps]) => {
        interface Node {
          props: Record<string, unknown> & { children: Node[]; content: Node };
        }
        const { storyStoreValue } = window.__STORYBOOK_PREVIEW__;
        const storyId = new URLSearchParams(window.location.search).get('id')!;
        const story = await storyStoreValue.loadStory({
          storyId: 'components-message-item--reasoning',
        });
        const Part = () => {
          const message = story.originalStoryFn() as Node;
          const part = message.props.children[childIndex];
          return {
            ...part,
            props: {
              ...part.props,
              ...outerProps,
              ...(innerProps && {
                content: {
                  ...part.props.content,
                  props: {
                    ...part.props.content.props,
                    ...innerProps,
                    regexFilterDownloadHandler: /bing/,
                    downloadHandler: () => {},
                  },
                },
              }),
            },
          };
        };
        window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
          storyId,
          updatedArgs: {
            children: {
              ...(storyStoreValue.args.get(storyId).avatar as object),
              type: Part,
              props: {},
            },
          },
        });
      },
      [index, props, inner] as const,
    );

  test('its text has smaller elements of its own', async ({ openStory }) => {
    const page = await openStory(item('assistant'));
    await renderPart(page, 1, {
      fullWidth: true,
      content: [
        '# Первый заголовок',
        '## Второй',
        '### Третий',
        'Абзац: **жирный**, __strong__, *курсив*, `код`, [ссылка](https://bothub.chat).',
        '',
        '- пункт',
        '- ещё пункт',
        '',
        '1. номер',
        '',
        '```ts',
        'const answer = 42;',
        '```',
      ].join('\n'),
    });
    const { button, wrapper } = getParts(page, 'Думал 41 секунду');
    await button.click();
    await wrapper.waitFor();
    await waitForChunks(page);
    await leave(page);
    await checkpoint('reasoning-nodes', page.locator('body'));
    const contentBox = await getBox(getContent(page));
    expect((await getBox(wrapper)).width).toBeCloseTo(contentBox.width, 0);
    const [first, second] = await Promise.all([
      getStyle(wrapper.getByText('Первый заголовок'), 'font-size'),
      getStyle(wrapper.getByText('Второй'), 'font-size'),
    ]);
    expect(parseFloat(first)).toBeGreaterThan(parseFloat(second));
    expect(await getStyle(wrapper.getByText('жирный'), 'font-weight')).toBe(
      '700',
    );

    // Selected: the colors of these elements too.
    await wrapper.evaluate((node) => {
      window.getSelection()!.selectAllChildren(node);
    });
    await checkpoint('reasoning-nodes-selected', wrapper);
  });

  test('a search result that can be downloaded', async ({ openStory }) => {
    const page = await openStory(item('assistant'));
    await renderPart(
      page,
      0,
      {},
      { downloadText: 'Скачать', pendingMessage: false },
    );
    const { button, wrapper } = getParts(page, 'Нашел 25 результатов');
    await button.click();
    await wrapper.waitFor();
    await settle(page);
    const card = wrapper.getByRole('listitem').nth(1);
    expect(await getStyle(card.getByRole('link'), 'cursor')).toBe('pointer');
    const [number, download] = [
      card.locator('[data-source-number]').locator('xpath=..'),
      card.locator('[data-source-number]').locator('xpath=../../div[2]'),
    ];
    await download.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('search-results-download', page.locator('body'));
    expect(await getText(tooltip)).toBe('Скачать');
    expect((await getBox(download)).x).toBeGreaterThan(
      (await getBox(number)).x,
    );
  });
});

describe('an answer that is being typed', () => {
  const getHtml = async (page: Page) => {
    await settle(page);
    return getContent(page).innerHTML();
  };

  test('a table: ends as the one of a static story', async ({ openStory }) => {
    const page = await openStory(item('typing-wide-table'), {
      settled: false,
    });
    // It starts over after a while: not the very end of an unknown round.
    await stopWhen(
      page,
      (root, end) => root.querySelectorAll('td').length === end,
      7,
    );
    await leave(page);
    await checkpoint('typing-table-first-row', getContent(page));
    expect(await page.getByRole('row').count()).toBe(2);

    const full = await openStory(item('typing-wide-table'), {
      settled: false,
    });
    await stopWhen(
      full,
      (root, end) => (root.textContent ?? '').includes(end),
      '2024-09-24',
    );
    await leave(full);
    await checkpoint('typing-table', getContent(full));
    const cell = full.getByRole('cell').last();
    expect(await getStyle(cell, 'content', '::after')).toBe('""');

    await setArgs(full, { typing: false });
    const still = await openMessage(openStory, 'wide-table');
    expect(await getHtml(full)).toBe(await getHtml(still));
    await checkpoint('typing-table-ended', getContent(full));
    expect(await getStyle(cell, 'content', '::after')).toBe('none');
  });

  test('a formula appears when its delimiter closes', async ({ openStory }) => {
    const text = [
      'Решим уравнение по формуле корней квадратного уравнения:',
      '',
      '$$',
      'x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      '$$',
      '',
      'Где дискриминант \\(D = b^2 - 4ac\\), а цена решения — $10.',
    ].join('\n');
    const page = await openStory(item('typing-formula'), { settled: false });
    await stopWhen(
      page,
      (root, end) => (root.textContent ?? '').includes(end),
      '— $10.',
    );
    await waitForChunks(page, 2);
    await checkpoint('typing-formula', getContent(page));
    await setArgs(page, { typing: false });

    const still = await openStory(item('assistant'));
    await setArgs(still, { children: text });
    await waitForChunks(still, 2);
    expect(await getHtml(page)).toBe(await getHtml(still));
  });

  test('a long answer: open code, then the whole first part', async ({
    openStory,
  }) => {
    const answer = createLongAnswer(20_000, true);
    const page = await openStory(item('typing-long-answer'), {
      settled: false,
      height: 1000,
    });
    const code = page.locator('[data-codeblock] code');
    await stopWhen(
      page,
      (root, end) => (root.textContent ?? '').includes(end),
      'done: false',
    );
    // Highlighted from time to time while it is typed.
    await code.getByText('false', { exact: true }).waitFor();
    await checkpoint('typing-code', getContent(page));

    const full = await openStory(item('typing-long-answer'), {
      settled: false,
      height: 1000,
    });
    const end = 'Сравните время ответа до и после.';
    await stopWhen(
      full,
      (root, text) => (root.textContent ?? '').includes(text),
      end,
    );
    await waitForChunks(full, 3);
    await leave(full);
    await checkpoint('typing-answer', getContent(full));
    await setArgs(full, { typing: false });

    // The story adds 60 characters at a time.
    const length = Math.ceil((answer.indexOf(end) + end.length) / 60) * 60;
    const still = await openStory(item('assistant'), { height: 1000 });
    await setArgs(still, { children: answer.slice(0, length) });
    await waitForChunks(still, 3);
    expect(await getHtml(full)).toBe(await getHtml(still));
  });
});
