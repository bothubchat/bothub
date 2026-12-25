import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  chromium,
  firefox,
  type Browser,
  type Locator,
  type Page,
} from 'playwright-core';
import { expect, inject, test as base } from 'vitest';

// `E2E_BROWSER=firefox` runs the tests in Firefox.
export const isFirefox = process.env.E2E_BROWSER === 'firefox';

export type StoryTheme = 'dark' | 'light';

export interface OpenStoryOptions {
  theme?: StoryTheme;
  width?: number;
  height?: number;
  /** A touch screen: no hover, a coarse pointer. */
  touch?: boolean;
  /**
   * Args of the story, as in the URL of Storybook: `disabled:!true`. A
   * callback the story calls while rendering has to be `!undefined`, else
   * Storybook shows an error about its implicit action.
   */
  args?: string;
  /** `false` for a story that moves by itself: not to wait until it stops. */
  settled?: boolean;
  /** The date and the time in the page, for a story that shows them. */
  now?: string;
  /**
   * For a story with pictures from other sites: every request there gets the
   * same picture, whether the machine is online or not.
   */
  offline?: boolean;
}

export type OpenStory = (
  id: string,
  options?: OpenStoryOptions,
) => Promise<Page>;

declare global {
  interface Window {
    // Storybook's own global of a preview.
    __STORYBOOK_ADDONS_CHANNEL__: {
      emit(event: string, payload: unknown): void;
    };
    __STORYBOOK_PREVIEW__: {
      storyStoreValue: {
        args: { get(storyId: string): Record<string, unknown> };
        /** Any other story of the build, with its component and args. */
        loadStory(options: { storyId: string }): Promise<{
          component: unknown;
          initialArgs: Record<string, unknown>;
          originalStoryFn(): unknown;
        }>;
      };
    };
    // The calls recorded by `handleArg`: `name` or `name(value)`.
    e2eCalls?: string[];
    // Runs the timeouts kept by `holdTimeouts`.
    e2eReleaseTimeouts?: () => void;
  }
}

/** What `offline` answers: a picture wider than high, in three colors. */
const offlineImage = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="#c2410c"/><rect width="100" height="200" fill="#0f766e"/><circle cx="200" cy="100" r="60" fill="#fde68a"/></svg>`;

const lightThemeGlobals = '&globals=backgrounds.value:!hex(FFFFFF)';

/**
 * Waits until nothing moves: fonts and images are loaded, no CSS transition
 * or finite animation is running, and neither the DOM (react-spring writes
 * inline styles on every frame) nor the scroll positions have changed for
 * several frames. Infinite CSS animations (skeletons, spinners) don't count.
 */
export const settle = async (page: Page, timeout = 10_000): Promise<void> => {
  const reason = await page.evaluate(
    (limit) =>
      new Promise<string | null>((resolve) => {
        // ~170 ms: longer than an event takes to start an animation.
        const quietFrames = 10;
        const startedAt = performance.now();
        let quiet = 0;
        let previous = '';

        const getPending = (): string | null => {
          if (document.fonts.status !== 'loaded') {
            return 'fonts are loading';
          }
          const image = [...document.images].find(
            ({ complete, loading }) => !complete && loading !== 'lazy',
          );
          if (image) {
            return `an image is loading: ${image.src}`;
          }
          const animation = document
            .getAnimations()
            .find(
              ({ playState, effect }) =>
                playState === 'running' &&
                Number.isFinite(effect?.getComputedTiming().endTime),
            );
          return animation
            ? `an animation is running: ${
                (animation as CSSTransition).transitionProperty ??
                (animation as CSSAnimation).animationName
              }`
            : null;
        };
        const getSnapshot = (): string => {
          const scroll = [...document.querySelectorAll('*')]
            .map(({ scrollLeft, scrollTop }) => `${scrollLeft},${scrollTop}`)
            .join(';');
          return `${scroll}${document.body.outerHTML}`;
        };

        const check = () => {
          const pending = getPending();
          const snapshot = getSnapshot();
          quiet = pending === null && snapshot === previous ? quiet + 1 : 0;
          previous = snapshot;

          if (quiet >= quietFrames) {
            resolve(null);
          } else if (performance.now() - startedAt > limit) {
            resolve(pending ?? 'the DOM keeps changing');
          } else {
            requestAnimationFrame(check);
          }
        };
        requestAnimationFrame(check);
      }),
    timeout,
  );
  if (reason !== null) {
    throw new Error(`The page didn't settle in ${timeout} ms: ${reason}`);
  }
};

/**
 * Changes the args of the open story, as the Controls panel does. Unlike
 * `args` of `openStory`, any prop, not only the ones Storybook knows.
 */
export const setArgs = (
  page: Page,
  updatedArgs: Record<string, unknown>,
): Promise<void> =>
  page.evaluate(
    (args) =>
      window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
        storyId: new URLSearchParams(window.location.search).get('id'),
        updatedArgs: args,
      }),
    updatedArgs,
  );

/**
 * Passes the story a callback that records its calls (`takeCalls`) and, like
 * the parent of a controlled component, updates its args: sets the given
 * ones or, for a name, the arg to the value it is called with.
 */
export const handleArg = (
  page: Page,
  callback: string,
  update: string | Record<string, unknown> = {},
): Promise<void> =>
  page.evaluate(
    ([name, updatedArgs]) => {
      const storyId = new URLSearchParams(window.location.search).get('id')!;
      const emit = (args: Record<string, unknown>) =>
        window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
          storyId,
          updatedArgs: args,
        });

      // The implicit actions of Storybook throw when they are called while the
      // story renders with new args, as a controlled field typed into does.
      const implicitActions = Object.entries(
        window.__STORYBOOK_PREVIEW__.storyStoreValue.args.get(storyId),
      ).filter(
        ([, value]) => typeof value === 'function' && 'implicit' in value,
      );

      emit({
        ...Object.fromEntries(implicitActions.map(([key]) => [key, () => {}])),
        [name]: (value?: unknown) => {
          // An event isn't serializable, and its value isn't of interest.
          const isEvent = typeof value === 'object' && value !== null;
          window.e2eCalls = [
            ...(window.e2eCalls ?? []),
            isEvent || value === undefined ? name : `${name}(${value})`,
          ];
          emit(
            typeof updatedArgs === 'string'
              ? { [updatedArgs]: value }
              : updatedArgs,
          );
        },
      });
    },
    [callback, update] as const,
  );

/** The calls of the `handleArg` callbacks since the last look. */
export const takeCalls = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const calls = window.e2eCalls ?? [];
    window.e2eCalls = [];
    return calls;
  });

/**
 * Keeps the timeouts of one delay, started from now on, from firing: to look
 * at a state that ends by itself (a copied icon, the controls of a video).
 * Returns a function that runs them and stops keeping new ones.
 */
export const holdTimeouts = async (
  page: Page,
  delay: number,
): Promise<() => Promise<void>> => {
  await page.evaluate((heldDelay) => {
    const { setTimeout: originalSet, clearTimeout: originalClear } = window;
    const held = new Map<number, () => void>();
    let nextId = -1;
    const patched = window as unknown as {
      setTimeout(callback: () => void, timeout?: number): number;
      clearTimeout(id?: number): void;
    };
    patched.setTimeout = (callback, timeout) => {
      if (timeout !== heldDelay) {
        return originalSet(callback, timeout);
      }
      held.set(nextId, callback);
      nextId -= 1;
      return nextId + 1;
    };
    patched.clearTimeout = (id) => {
      if (id === undefined || !held.delete(id)) {
        originalClear(id);
      }
    };
    window.e2eReleaseTimeouts = () => {
      window.setTimeout = originalSet;
      window.clearTimeout = (id) => {
        if (typeof id !== 'number' || !held.delete(id)) {
          originalClear(id);
        }
      };
      held.forEach((callback) => callback());
      held.clear();
    };
  }, delay);
  return () => page.evaluate(() => window.e2eReleaseTimeouts?.());
};

/**
 * Stops a story that streams its text: every interval of the page, at the
 * very moment `isReached` becomes true for the root of the story. It is
 * called in the page after every change of the DOM.
 */
export const stopWhen = <Arg extends string | number>(
  page: Page,
  isReached: (root: HTMLElement, arg: Arg) => boolean,
  arg: Arg,
): Promise<void> =>
  page.evaluate(
    ([source, value]) =>
      new Promise<void>((resolve) => {
        const root = document.querySelector<HTMLElement>('#storybook-root')!;
        // Playwright passes functions as their source only at the top level.
        // eslint-disable-next-line @typescript-eslint/no-implied-eval, no-new-func
        const check = new Function(`return ${source}`)() as (
          element: HTMLElement,
          arg: unknown,
        ) => boolean;
        const observer = new MutationObserver(() => {
          if (!check(root, value)) {
            return;
          }
          observer.disconnect();
          const last = window.setInterval(() => {}, 1e6);
          for (let id = 1; id <= last; id += 1) {
            window.clearInterval(id);
          }
          resolve();
        });
        observer.observe(root, {
          childList: true,
          characterData: true,
          subtree: true,
        });
      }),
    [isReached.toString(), arg] as const,
  );

type Pseudo = '::before' | '::after' | '::placeholder' | '::selection';

/** Computed styles of an element or of its pseudo-element. */
export const getStyles = <Property extends string>(
  locator: Locator,
  properties: readonly Property[],
  pseudo?: Pseudo,
): Promise<Record<Property, string>> =>
  locator.evaluate(
    (element, [names, pseudoElement]) => {
      const style = getComputedStyle(element, pseudoElement);
      return Object.fromEntries(
        names.map((name) => [name, style.getPropertyValue(name)]),
      ) as Record<Property, string>;
    },
    [properties, pseudo] as const,
  );

/** One computed property of an element or of its pseudo-element. */
export const getStyle = async (
  locator: Locator,
  property: string,
  pseudo?: Pseudo,
): Promise<string> => (await getStyles(locator, [property], pseudo))[property];

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The box of an element in the viewport; throws when it isn't rendered. */
export const getBox = async (locator: Locator): Promise<Box> => {
  const box = await locator.boundingBox();
  if (box === null) {
    throw new Error(`${locator} has no box`);
  }
  return box;
};

/** The center of a box. */
export const getCenter = ({ x, y, width, height }: Box) => ({
  x: x + width / 2,
  y: y + height / 2,
});

/** The visible text of an element, its no-break spaces as plain ones. */
export const getText = async (locator: Locator): Promise<string> =>
  (await locator.innerText()).replace(/\s+/g, ' ').trim();

/** Whether the whole element is inside the viewport. */
export const isInViewport = async (locator: Locator): Promise<boolean> => {
  const { x, y, width, height } = await getBox(locator);
  const viewport = locator.page().viewportSize()!;
  return (
    x >= 0 &&
    y >= 0 &&
    x + width <= viewport.width &&
    y + height <= viewport.height
  );
};

/** Moves the mouse to a corner of the page, away from every component. */
export const leave = async (page: Page): Promise<void> => {
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width - 1, height - 1);
};

/** Whether the element, or a part of it, has the focus. */
export const hasFocus = (locator: Locator): Promise<boolean> =>
  locator.evaluate((element) => element.matches(':focus-within'));

/**
 * What a checkpoint records of an element, its descendants and their
 * pseudo-elements. Not `animation-name`: styled-components and the SCSS
 * modules name the same keyframes differently.
 */
const checkpointProperties = [
  'align-items',
  'align-self',
  'animation-duration',
  'animation-iteration-count',
  'animation-play-state',
  'appearance',
  'aspect-ratio',
  'backdrop-filter',
  'background-clip',
  'background-color',
  'background-image',
  'background-position',
  'background-repeat',
  'background-size',
  'border-bottom-color',
  'border-bottom-left-radius',
  'border-bottom-right-radius',
  'border-bottom-style',
  'border-bottom-width',
  'border-collapse',
  'border-left-color',
  'border-left-style',
  'border-left-width',
  'border-right-color',
  'border-right-style',
  'border-right-width',
  'border-spacing',
  'border-top-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-top-style',
  'border-top-width',
  'bottom',
  'box-shadow',
  'box-sizing',
  'clip-path',
  'color',
  'column-gap',
  'content',
  'cursor',
  'display',
  'field-sizing',
  'fill',
  'filter',
  'flex-basis',
  'flex-direction',
  'flex-grow',
  'flex-shrink',
  'flex-wrap',
  'font-family',
  'font-size',
  'font-style',
  'font-variant-numeric',
  'font-weight',
  'grid-column-end',
  'grid-column-start',
  'grid-row-end',
  'grid-row-start',
  'grid-template-areas',
  'grid-template-columns',
  'height',
  'isolation',
  'justify-content',
  'justify-items',
  'justify-self',
  'left',
  'letter-spacing',
  'line-height',
  'list-style-type',
  'margin-bottom',
  'margin-left',
  'margin-right',
  'margin-top',
  'mask-image',
  'max-height',
  'max-width',
  'min-height',
  'min-width',
  'object-fit',
  'object-position',
  'opacity',
  'order',
  'outline-color',
  'outline-offset',
  'outline-style',
  'outline-width',
  'overflow-wrap',
  'overflow-x',
  'overflow-y',
  'padding-bottom',
  'padding-left',
  'padding-right',
  'padding-top',
  'pointer-events',
  'position',
  'right',
  'rotate',
  'row-gap',
  'scale',
  'scrollbar-width',
  'stroke',
  'text-align',
  'text-decoration-line',
  'text-overflow',
  'text-transform',
  'top',
  'touch-action',
  'transform',
  'transform-origin',
  'transition-delay',
  'transition-duration',
  'transition-property',
  'transition-timing-function',
  'user-select',
  'vertical-align',
  'visibility',
  'white-space',
  'width',
  'word-break',
  'z-index',
] as const;

/**
 * Stops the infinite animations (skeletons and spinners, of CSS and of SVG)
 * at the same moment in every run; `false` starts them again.
 */
const freezeAnimations = (page: Page, frozen: boolean): Promise<void> =>
  page.evaluate((freeze) => {
    document
      .getAnimations()
      // A finished one that fills forwards would start again.
      .filter(({ effect }) => effect?.getComputedTiming().endTime === Infinity)
      .forEach((animation) => {
        if (freeze) {
          animation.pause();
          animation.currentTime = 500;
        } else {
          animation.play();
        }
      });
    // The loaders: `<animateTransform>` isn't among the animations above.
    document.querySelectorAll('svg').forEach((svg) => {
      if (!svg.querySelector('animateTransform, animate')) {
        return;
      }
      if (freeze) {
        svg.pauseAnimations();
        svg.setCurrentTime(0.5);
      } else {
        svg.unpauseAnimations();
      }
    });
  }, frozen);

const checkpointNames = new Set<string>();

/**
 * Records a state for the comparison of two builds (compare.ts), only with
 * E2E_CAPTURE_DIR set: `<test file>--<name>.png`, the visible part of the
 * element with a margin for its shadow and outline, and `….json`, the
 * computed styles of the element, its descendants and their pseudo-elements.
 * For `body`, the whole viewport with the overlays.
 */
export const checkpoint = async (
  name: string,
  locator: Locator,
  properties: readonly string[] = checkpointProperties,
): Promise<void> => {
  const page = locator.page();
  await settle(page);

  const file = `${path.basename(expect.getState().testPath ?? '', '.e2e.ts')}--${name}`;
  if (checkpointNames.has(file)) {
    throw new Error(`The checkpoint ${file} is already recorded`);
  }
  checkpointNames.add(file);

  // Fails without a capture too when the element isn't there or isn't one.
  const elementBox = await getBox(locator);
  const directory = process.env.E2E_CAPTURE_DIR;
  if (!directory) {
    return;
  }

  await freezeAnimations(page, true);
  const styles = await locator.evaluate((root, names) => {
    const result: Record<string, Record<string, string>> = {};
    const record = (element: Element, key: string) => {
      for (const pseudo of ['', '::before', '::after']) {
        const style = getComputedStyle(element, pseudo || null);
        if (!pseudo || style.content !== 'none') {
          result[`${key}${pseudo}`] = Object.fromEntries(
            names
              // The color of a border or an outline that isn't drawn.
              .filter((property) => {
                const line = property.match(/^(border-.+|outline)-color$/)?.[1];
                return (
                  !line || style.getPropertyValue(`${line}-style`) !== 'none'
                );
              })
              .map((property) => [
                property,
                style
                  .getPropertyValue(property)
                  // A picture is a file in one build, a data URI in another.
                  .replace(/url\([^)]*\)/g, 'url()')
                  // A minifier drops the default stops of a gradient.
                  .replace(/ 0%,/g, ',')
                  .replace(/ 100%\)/g, ')'),
              ]),
          );
        }
      }
      [...element.children].forEach((child, index) =>
        record(child, `${key} > ${child.localName}:nth-child(${index + 1})`),
      );
    };
    record(root, root.localName);
    return result;
  }, properties);

  const margin = 8;
  const viewport = page.viewportSize()!;
  // `body`: the whole page. Its box doesn't have the overlays in it.
  const isPage = await locator.evaluate((node) => node === document.body);
  const box = isPage ? { x: 0, y: 0, ...viewport } : elementBox;
  const x = Math.max(0, Math.floor(box.x) - margin);
  const y = Math.max(0, Math.floor(box.y) - margin);
  const right = Math.min(viewport.width, Math.ceil(box.x + box.width) + margin);
  const bottom = Math.min(
    viewport.height,
    Math.ceil(box.y + box.height) + margin,
  );

  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(
    path.join(directory, `${file}.json`),
    JSON.stringify(styles, null, 2),
  );
  await page.screenshot({
    path: path.join(directory, `${file}.png`),
    clip: { x, y, width: right - x, height: bottom - y },
  });
  await freezeAnimations(page, false);
};

const createStoryOpener =
  (browser: Browser, pages: Page[], pageErrors: string[]): OpenStory =>
  async (
    id,
    {
      theme = 'dark',
      width = 1280,
      height = 800,
      touch = false,
      args,
      settled = true,
      now,
      offline = false,
    } = {},
  ) => {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      hasTouch: touch,
      // Firefox has no mobile emulation in Playwright.
      isMobile: touch && !isFirefox,
    });
    // Well below the timeout of a test, to name the locator that failed.
    page.setDefaultTimeout(10_000);
    pages.push(page);
    page.on('pageerror', (error) => pageErrors.push(`${id}: ${error}`));
    if (now !== undefined) {
      await page.clock.setFixedTime(now);
    }
    if (offline) {
      await page.route(
        (url) =>
          url.protocol.startsWith('http') &&
          url.origin !== inject('storybookUrl'),
        (route) =>
          route.fulfill({
            contentType: 'image/svg+xml',
            headers: { 'access-control-allow-origin': '*' },
            body: offlineImage,
          }),
      );
    }
    await page.goto(
      `${inject('storybookUrl')}/iframe.html?id=${id}&viewMode=story${
        theme === 'light' ? lightThemeGlobals : ''
      }${args ? `&args=${args}` : ''}`,
    );
    await page.waitForFunction(
      () =>
        document.body.matches('.sb-show-errordisplay, .sb-show-nopreview') ||
        (document.body.matches('.sb-show-main') &&
          document.querySelector('#storybook-root')!.childElementCount > 0),
    );
    const error = await page.evaluate(() =>
      document.body.matches('.sb-show-main')
        ? null
        : document.querySelector('#error-message')?.textContent,
    );
    if (error !== null) {
      throw new Error(`The story ${id} isn't rendered: ${error}`);
    }
    // Every font of the story, not only the ones it already shows: a tooltip
    // measured with a fallback font isn't placed again when its own arrives.
    await page.evaluate(() =>
      Promise.all([...document.fonts].map((font) => font.load())),
    );
    if (settled) {
      await settle(page);
    }
    return page;
  };

/**
 * `test` with `openStory(id, { theme, width, height })`: a page with a story
 * that has settled, in a browser context of its own. A test fails on an
 * uncaught error in its pages; a failed one leaves screenshots of them.
 */
export const test = base
  // The empty pattern is Vitest's way to say "no other fixtures".
  // eslint-disable-next-line no-empty-pattern
  .extend('browser', { scope: 'file' }, async ({}, { onCleanup }) => {
    const browser = await (isFirefox ? firefox : chromium).launch({
      ...(!isFirefox && {
        // Else a repainted text may keep a few pixels of its last frame, and
        // two runs of one build differ.
        args: ['--disable-partial-raster'],
        // Scrollbars as in a desktop browser: headless Chromium hides them.
        ignoreDefaultArgs: ['--hide-scrollbars'],
      }),
    });
    onCleanup(() => browser.close());
    return browser;
  })
  .extend('openStory', async ({ browser, task }, { onCleanup }) => {
    const pages: Page[] = [];
    const pageErrors: string[] = [];
    onCleanup(async () => {
      if (task.result?.state === 'fail') {
        const directory = path.join(os.tmpdir(), 'bothub-ui-e2e');
        for (const [index, page] of pages.entries()) {
          const name = `${path.basename(task.file.name)}-${task.name}-${index}`;
          const file = path.join(
            directory,
            `${name.replace(/[^\w.-]+/g, '-')}.png`,
          );
          await page.screenshot({ path: file });
          console.error(`${task.name}: ${file}`);
        }
      }
      await Promise.all(pages.map((page) => page.close()));
      expect(pageErrors, 'uncaught errors in the page').toEqual([]);
    });
    return createStoryOpener(browser, pages, pageErrors);
  });
