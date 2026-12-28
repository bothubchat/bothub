import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getStyles,
  getText,
  hasFocus,
  holdTimeouts,
  leave,
  setArgs,
  settle,
  test,
  type OpenStory,
  type OpenStoryOptions,
} from './harness';

const phone = { width: 375, height: 800 };
const touchPhone = { ...phone, touch: true };

const item = (name: string) => `components-message-item--${name}`;

const getContent = (page: Page) =>
  page.locator('[data-message-content]').first();

/** The drawing of an icon; its ids are new every time it is mounted. */
const getIcon = (locator: Locator) =>
  locator
    .locator('svg')
    .first()
    .evaluate((node) =>
      [...node.querySelectorAll('path')]
        .map((path) => path.getAttribute('d'))
        .join(' '),
    );

const getBackground = async (locator: Locator) => {
  await settle(locator.page());
  return getStyle(locator, 'background-color');
};

/** Changes the props of the player: the only child of the message. */
const setPlayerProps = (page: Page, props: Record<string, unknown>) =>
  page.evaluate((updatedProps) => {
    const storyId = new URLSearchParams(window.location.search).get('id')!;
    const { children } = window.__STORYBOOK_PREVIEW__.storyStoreValue.args.get(
      storyId,
    ) as { children: { props: object } };
    window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
      storyId,
      updatedArgs: {
        children: {
          ...children,
          props: { ...children.props, ...updatedProps },
        },
      },
    });
  }, props);

/**
 * Moves the media to a time where it stays, whether it plays or not: with
 * the rate 0 a playing one is not paused.
 */
const holdAt = async (media: Locator, time: number) => {
  await media.evaluate(
    (node, value) =>
      new Promise<void>((resolve) => {
        const element = node as HTMLMediaElement;
        element.playbackRate = 0;
        element.addEventListener('seeked', () => resolve(), { once: true });
        element.currentTime = value;
      }),
    time,
  );
};

const isPaused = (media: Locator) =>
  media.evaluate((node) => (node as HTMLMediaElement).paused);

const getTime = (media: Locator) =>
  media.evaluate((node) => (node as HTMLMediaElement).currentTime);

describe('video', () => {
  const getParts = (page: Page) => {
    const player = page.getByRole('group', { name: 'Видеоплеер' });
    // The big one before the start, then the one of a touch screen and the
    // one in the bar.
    const bar = player
      .getByRole('slider', { name: 'Перемотка', includeHidden: true })
      .locator('xpath=../following-sibling::div');
    const timeline = player.locator('input').first();
    return {
      player,
      video: player.locator('video'),
      bigPlay: player.getByRole('button', { name: 'Воспроизвести' }).first(),
      bar,
      /** The layer with the timeline and the bar. */
      controls: bar.locator('xpath=..'),
      toggle: bar.getByRole('button').first(),
      mute: bar.getByRole('button', { name: / звук$/ }),
      volume: bar.locator('input'),
      speed: bar.getByRole('button', { name: /^Скорость/ }),
      menu: player.getByRole('menu', { name: 'Скорость' }),
      timeline,
      preview: timeline.locator('xpath=preceding-sibling::span[1]'),
      thumb: timeline.locator('xpath=preceding-sibling::span[2]'),
    };
  };
  /** The delay after which the controls hide while the video plays. */
  const hideDelay = 2500;

  const open = async (openStory: OpenStory, options?: OpenStoryOptions) => {
    const page = await openStory(item('video'), options);
    await getParts(page).bigPlay.waitFor();
    // How much of the file has come differs in every run: the same width of
    // that part of the timeline, whatever the player says.
    await getParts(page).player.evaluate((node) => {
      const { style } = node as HTMLElement;
      const setProperty = style.setProperty.bind(style);
      setProperty('--video-buffered', '0.8');
      style.setProperty = (name, value) => {
        if (name !== '--video-buffered') {
          setProperty(name, value);
        }
      };
    });
    return page;
  };
  /** A video that plays at two seconds, the mouse outside. */
  const openPlaying = async (
    openStory: OpenStory,
    options?: OpenStoryOptions,
  ) => {
    const page = await open(openStory, options);
    const { bigPlay, video } = getParts(page);
    if (options?.touch) {
      await bigPlay.tap();
    } else {
      await bigPlay.click();
      await leave(page);
    }
    await expect.poll(() => isPaused(video)).toBe(false);
    await holdAt(video, 2);
    if (!options?.touch) {
      // The start shows the controls for a while, the mouse that leaves hides.
      await video.hover();
      await leave(page);
    }
    return page;
  };
  const areControlsShown = async (page: Page) => {
    await settle(page);
    return (await getStyle(getParts(page).controls, 'opacity')) === '1';
  };

  test('before the start: a big button, the duration', async ({
    openStory,
  }) => {
    const page = await open(openStory);
    const { player, bigPlay, controls } = getParts(page);
    await leave(page);
    await checkpoint('video-idle', player);
    expect(await areControlsShown(page)).toBe(false);
    expect(await getStyle(controls, 'pointer-events')).toBe('none');
    expect(await player.getByText('0:05', { exact: true }).isVisible()).toBe(
      true,
    );
    const [playerBox, playBox] = await Promise.all([
      getBox(player),
      getBox(bigPlay),
    ]);
    expect(getCenter(playBox).x).toBeCloseTo(getCenter(playerBox).x, 0);
    expect(playerBox.width / playerBox.height).toBeCloseTo(16 / 9, 1);

    await bigPlay.hover();
    await checkpoint('video-play-hover', player);
    expect((await getBox(bigPlay)).width).toBeGreaterThan(playBox.width);
    await page.mouse.down();
    await checkpoint('video-play-pressed', player);
    expect((await getBox(bigPlay)).width).toBeLessThan(playBox.width);
    await leave(page);
    await page.mouse.up();
  });

  test('plays; the controls hide after a while and without the mouse', async ({
    openStory,
  }) => {
    const page = await openPlaying(openStory);
    const { player, video, bar, toggle } = getParts(page);
    await page.mouse.move(100, 700);
    await checkpoint('video-playing', player);
    expect(await areControlsShown(page)).toBe(false);
    expect(await player.getByText('0:05', { exact: true }).count()).toBe(0);
    // Its progress is a thin line.
    const line = bar.locator('xpath=../preceding-sibling::div[1]');
    expect(await getStyle(line, 'opacity')).toBe('1');
    expect(await getStyle(line, 'transform', '::after')).toContain('0.34');

    const release = await holdTimeouts(page, hideDelay);
    await video.hover();
    await checkpoint('video-controls', player);
    expect(await areControlsShown(page)).toBe(true);
    expect(await getText(bar)).toContain('0:02 / 0:05');
    expect(await getStyle(player, 'cursor')).toBe('default');
    expect(await toggle.getAttribute('aria-label')).toBe('Пауза');
    // The mouse stands still.
    await release();
    await settle(page);
    expect(await areControlsShown(page)).toBe(false);
    expect(await getStyle(player, 'cursor')).toBe('none');

    // Paused by a click on the video: the controls stay.
    await video.click();
    await expect.poll(() => isPaused(video)).toBe(true);
    await leave(page);
    await checkpoint('video-paused', player);
    expect(await areControlsShown(page)).toBe(true);
    expect(await toggle.getAttribute('aria-label')).toBe('Воспроизвести');
    await toggle.click();
    await expect.poll(() => isPaused(video)).toBe(false);
  });

  test('the bar: hover of its buttons', async ({ openStory }) => {
    const page = await openPlaying(openStory);
    const { video, bar, controls, toggle } = getParts(page);
    await video.click();
    const transparent = await getStyle(toggle, 'background-color');
    for (const [index, name] of [
      'Воспроизвести',
      'Скачать видео',
      'Во весь экран',
    ].entries()) {
      const button = bar.getByRole('button', { name });
      await button.hover();
      await checkpoint(`video-button-${index}`, controls);
      expect(await getStyle(button, 'background-color')).not.toBe(transparent);
    }
    expect(await getBackground(toggle)).toBe(transparent);
  });

  test('the timeline: a preview under the mouse, a click, a drag', async ({
    openStory,
  }) => {
    const page = await openPlaying(openStory);
    const { video, timeline, preview, thumb, controls, bar } = getParts(page);
    await video.click();
    await leave(page);
    await settle(page);
    const { x, y, width, height } = await getBox(timeline);
    const middle = y + height / 2;
    expect(await getStyle(thumb, 'opacity')).toBe('0');
    await page.mouse.move(x + width * 0.75, middle);
    await checkpoint('video-timeline-hover', controls);
    expect(await getStyle(thumb, 'opacity')).toBe('1');
    expect(await getStyle(preview, 'opacity')).toBe('1');
    expect(await preview.textContent()).toBe('0:04');
    expect(getCenter(await getBox(preview)).x).toBeCloseTo(x + width * 0.75, 0);
    // At an edge the preview stays inside.
    await page.mouse.move(x + 1, middle);
    await checkpoint('video-timeline-hover-start', controls);
    expect((await getBox(preview)).x).toBeGreaterThan(x - 5);

    await page.mouse.click(x + width / 2, middle);
    await expect.poll(() => getTime(video)).toBeCloseTo(5.766 / 2, 1);
    await leave(page);
    await checkpoint('video-timeline-clicked', controls);
    expect(getCenter(await getBox(thumb)).x).toBeCloseTo(x + width / 2, -1);

    // The drag goes on outside of the timeline.
    await page.mouse.move(x + width / 2, middle);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.25, middle - 100, { steps: 4 });
    await expect.poll(() => getTime(video)).toBeCloseTo(5.766 / 4, 1);
    await checkpoint('video-timeline-drag', controls);
    expect(await getStyle(preview, 'opacity')).toBe('1');
    await page.mouse.up();
    await leave(page);
    await settle(page);
    expect(await getStyle(preview, 'opacity')).toBe('0');
    expect(await getText(bar)).toContain('0:01 / 0:05');
  });

  test('the volume: a slider under the mouse, mute', async ({ openStory }) => {
    const page = await openPlaying(openStory);
    const { video, mute, volume, bar, controls } = getParts(page);
    await video.click();
    await leave(page);
    await settle(page);
    const slider = volume.locator('xpath=..');
    expect((await getBox(slider)).width).toBe(0);
    await mute.hover();
    await checkpoint('video-volume', controls);
    const { width } = await getBox(slider);
    expect(width).toBeGreaterThan(60);
    const getVolume = () =>
      video.evaluate((node) => {
        const { volume: level, muted } = node as HTMLVideoElement;
        return muted ? 0 : level;
      });
    const icons = [await getIcon(mute)];
    const box = await getBox(volume);
    await page.mouse.click(box.x + box.width * 0.3, box.y + box.height / 2);
    await checkpoint('video-volume-low', controls);
    expect(await getVolume()).toBeCloseTo(0.27, 1);
    icons.push(await getIcon(mute));
    await mute.click();
    await checkpoint('video-muted', controls);
    expect(await getVolume()).toBe(0);
    icons.push(await getIcon(mute));
    // A crossed out, a low and a high one.
    expect(new Set(icons).size).toBe(3);
    expect(await mute.getAttribute('aria-label')).toBe('Включить звук');
    await mute.click();
    expect(await getVolume()).toBeCloseTo(0.27, 1);
    await page.mouse.click(700, 700);
    await settle(page);
    expect((await getBox(slider)).width).toBe(0);
    expect(await getText(bar)).toContain('0:02 / 0:05');
  });

  test('the speed: a menu over the bar', async ({ openStory }) => {
    const page = await openPlaying(openStory);
    const { video, speed, menu, player } = getParts(page);
    await video.click();
    await speed.click();
    await menu.waitFor();
    const options = menu.getByRole('menuitemradio');
    expect(await options.allInnerTexts()).toEqual([
      expect.stringMatching(/^0[.,]5×$/),
      '1×',
      expect.stringMatching(/^1[.,]25×$/),
      expect.stringMatching(/^1[.,]5×$/),
      '2×',
    ]);
    expect(await hasFocus(options.nth(1))).toBe(true);
    await options.nth(4).hover();
    await checkpoint('video-speed-hover', player);
    expect(await getBackground(options.nth(4))).toBe(
      await getBackground(options.nth(1)),
    );
    expect(await getBackground(options.nth(3))).not.toBe(
      await getBackground(options.nth(4)),
    );
    const [menuBox, speedBox] = await Promise.all([
      getBox(menu),
      getBox(speed),
    ]);
    expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(speedBox.y);
    await options.nth(4).click();
    await menu.waitFor({ state: 'detached' });
    await leave(page);
    await checkpoint('video-speed-chosen', player);
    expect(await getText(speed)).toBe('2×');
    expect(
      await video.evaluate((node) => (node as HTMLVideoElement).playbackRate),
    ).toBe(2);

    // The keyboard, then a press outside.
    await speed.focus();
    await page.keyboard.press('Enter');
    await menu.waitFor();
    expect(await hasFocus(options.nth(4))).toBe(true);
    await page.keyboard.press('ArrowDown');
    expect(await hasFocus(options.first())).toBe(true);
    await checkpoint('video-speed-focus', player);
    await page.keyboard.press('End');
    expect(await hasFocus(options.last())).toBe(true);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'detached' });
    expect(await hasFocus(speed)).toBe(true);
    await speed.click();
    await menu.waitFor();
    await page.mouse.click(300, 600);
    await menu.waitFor({ state: 'detached' });
  });

  test('keyboard: the focus shows the controls, keys drive the player', async ({
    openStory,
  }) => {
    const page = await openPlaying(openStory);
    const { player, video, mute, timeline, thumb } = getParts(page);
    const release = await holdTimeouts(page, hideDelay);
    await player.focus();
    await page.keyboard.press('Space');
    await expect.poll(() => isPaused(video)).toBe(true);
    await checkpoint('video-focus', player);
    expect(await getStyle(player, 'outline-style')).toBe('solid');
    expect(await areControlsShown(page)).toBe(true);

    await page.keyboard.press('3');
    await expect.poll(() => getTime(video)).toBeCloseTo(5.766 * 0.3, 1);
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => getTime(video)).toBe(0);
    await page.keyboard.press('m');
    expect(await mute.getAttribute('aria-label')).toBe('Включить звук');
    await page.keyboard.press('m');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    expect(
      await video.evaluate((node) => (node as HTMLVideoElement).volume),
    ).toBeCloseTo(0.8, 5);

    // A focused part of the bar keeps the controls too.
    await page.keyboard.press('Space');
    await expect.poll(() => isPaused(video)).toBe(false);
    await holdAt(video, 2);
    await page.keyboard.press('Tab');
    expect(await hasFocus(timeline)).toBe(true);
    await leave(page);
    await release();
    await checkpoint('video-timeline-focus', player);
    expect(await areControlsShown(page)).toBe(true);
    expect(await getStyle(thumb, 'opacity')).toBe('1');
    // A ring instead of its shadow.
    expect(await getStyle(thumb, 'box-shadow')).toMatch(/0px 0px 0px [\d.]+px/);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await checkpoint('video-mute-focus', player);
    await page.keyboard.press('Tab');
    await checkpoint('video-volume-focus', player);
  });

  test('fullscreen: larger controls over the whole screen', async ({
    openStory,
  }) => {
    const page = await openPlaying(openStory);
    const { player, video, bar, speed, menu, toggle } = getParts(page);
    await video.click();
    const size = (await getBox(toggle)).height;
    await bar.getByRole('button', { name: 'Во весь экран' }).click();
    const exit = bar.getByRole('button', {
      name: 'Выйти из полноэкранного режима',
    });
    await exit.waitFor();
    await leave(page);
    await checkpoint('video-fullscreen', player);
    const { width, height } = await page.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    }));
    expect(await getBox(player)).toEqual({ x: 0, y: 0, width, height });
    expect((await getBox(toggle)).height).toBeGreaterThan(size);
    await speed.click();
    await menu.waitFor();
    await leave(page);
    await checkpoint('video-fullscreen-menu', player);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'detached' });

    await exit.click();
    await bar.getByRole('button', { name: 'Во весь экран' }).waitFor();
    await leave(page);
    await checkpoint('video-fullscreen-exit', player);
    expect((await getBox(player)).width).toBeLessThan(width / 2);
    await player.focus();
    await page.keyboard.press('f');
    await exit.waitFor();
  });

  test('the end: a dark frame, a button to watch it again', async ({
    openStory,
  }) => {
    const page = await openPlaying(openStory);
    const { player, video, toggle } = getParts(page);
    await video.evaluate((node) => {
      const element = node as HTMLVideoElement;
      element.currentTime = element.duration - 0.05;
      element.playbackRate = 1;
    });
    const replay = player.getByRole('button', { name: 'Смотреть снова' });
    await replay.first().waitFor();
    await leave(page);
    await checkpoint('video-ended', player);
    expect(await toggle.getAttribute('aria-label')).toBe('Смотреть снова');
    const idle = await getBackground(replay.first());
    await replay.first().hover();
    await checkpoint('video-replay-hover', player);
    expect(await getBackground(replay.first())).not.toBe(idle);
    await replay.first().click();
    await expect.poll(() => isPaused(video)).toBe(false);
    expect(await getTime(video)).toBeLessThan(3);
    await expect.poll(() => toggle.getAttribute('aria-label')).toBe('Пауза');
  });

  test('a touch screen: buttons in the middle, a tap hides them', async ({
    openStory,
  }) => {
    const page = await open(openStory, touchPhone);
    await checkpoint('video-touch-idle', page.locator('body'));
    const { player, bigPlay, video, bar } = getParts(page);
    const release = await holdTimeouts(page, hideDelay);
    await bigPlay.tap();
    await expect.poll(() => isPaused(video)).toBe(false);
    await holdAt(video, 2);
    const center = player
      .getByRole('button', { name: 'Назад на 10 секунд' })
      .locator('xpath=..');
    const isShown = async () => {
      await settle(page);
      return (await getStyle(center, 'opacity')) === '1';
    };
    await checkpoint('video-touch-playing', page.locator('body'));
    expect(await isShown()).toBe(true);
    // One button to play is enough, the volume has keys of its own.
    expect(await bar.getByRole('button', { name: 'Пауза' }).count()).toBe(0);
    expect(await bar.locator('input').isVisible()).toBe(false);

    const { x, y } = await getBox(video);
    await page.touchscreen.tap(x + 30, y + 30);
    expect(await isShown()).toBe(false);
    expect(await isPaused(video)).toBe(false);
    await checkpoint('video-touch-hidden', page.locator('body'));
    await page.touchscreen.tap(x + 30, y + 30);
    expect(await isShown()).toBe(true);
    await center.getByRole('button', { name: 'Назад на 10 секунд' }).tap();
    await expect.poll(() => getTime(video)).toBe(0);
    await center.getByRole('button', { name: 'Пауза' }).tap();
    await expect.poll(() => isPaused(video)).toBe(true);
    await checkpoint('video-touch-paused', page.locator('body'));
    await bar.getByRole('button', { name: /^Скорость/ }).tap();
    await getParts(page).menu.waitFor();
    await checkpoint('video-touch-menu', page.locator('body'));
    await release();
  });

  test('buffering: a spinner over a video that waits', async ({
    openStory,
  }) => {
    const page = await openPlaying(openStory);
    const { player, video } = getParts(page);
    await video.dispatchEvent('waiting');
    const spinner = player.getByRole('status', { name: 'Видео загружается' });
    await spinner.waitFor();
    await checkpoint('video-buffering', player);
    await video.dispatchEvent('playing');
    await spinner.waitFor({ state: 'detached' });
  });

  test('loading, then an error with a button to try again', async ({
    openStory,
  }) => {
    const loading = await openStory(item('video-loading'));
    const player = loading.getByRole('group', { name: 'Видеоплеер' });
    await checkpoint('video-loading', player);
    expect(await player.getAttribute('aria-busy')).toBe('true');
    expect(await player.getByRole('button').count()).toBe(0);

    for (const theme of ['dark', 'light'] as const) {
      const page = await openStory(item('video-error'), { theme });
      const alert = page.getByRole('alert');
      await alert.waitFor();
      await alert.getByRole('button', { name: 'Повторить' }).hover();
      await checkpoint(
        `video-error-${theme}`,
        page.getByRole('group', { name: 'Видеоплеер' }),
      );
      expect(await getText(alert)).toBe(
        'Не удалось загрузить видео Ссылка устарела или пропало соединение Повторить',
      );
      await page.setViewportSize(phone);
      await leave(page);
      await checkpoint(`video-error-phone-${theme}`, page.locator('body'));
      // Tries, and fails again.
      await alert.getByRole('button', { name: 'Повторить' }).click();
      await alert.waitFor();
    }
  });
});

describe('music', () => {
  const getParts = (page: Page) => {
    const player = page.getByRole('group', { name: /^Music/ });
    return {
      player,
      audio: player.locator('audio'),
      toggle: player.getByRole('button'),
      slider: player.getByRole('slider'),
      time: player.getByText(/^\d\d:\d\d \/ \d\d:\d\d$/),
    };
  };

  test('hover and press of the button, play and pause', async ({
    openStory,
  }) => {
    const page = await openStory(item('music'));
    const { player, toggle, audio, time } = getParts(page);
    await toggle.waitFor();
    await leave(page);
    await checkpoint('music-idle', getContent(page));
    expect(await getText(time)).toBe('00:00 / 00:06');
    const { width } = await getBox(toggle);
    await toggle.hover();
    await checkpoint('music-hover', player);
    expect((await getBox(toggle)).width).toBeGreaterThan(width);
    await page.mouse.down();
    await checkpoint('music-pressed', player);
    expect((await getBox(toggle)).width).toBeLessThan(width);
    await page.mouse.up();
    await expect.poll(() => isPaused(audio)).toBe(false);
    await holdAt(audio, 3);
    await leave(page);
    await checkpoint('music-playing', player);
    expect(await toggle.getAttribute('aria-label')).toBe('Pause');
    expect(await toggle.getAttribute('aria-pressed')).toBe('true');
    expect(await getText(time)).toBe('00:03 / 00:06');
    await toggle.click();
    await expect.poll(() => toggle.getAttribute('aria-pressed')).toBe('false');
    expect(await isPaused(audio)).toBe(true);
  });

  test('the slider: a click, a drag, keys', async ({ openStory }) => {
    const page = await openStory(item('music'));
    const { player, slider, audio, time } = getParts(page);
    await slider.waitFor();
    const { x, y, width, height } = await getBox(slider.locator('xpath=..'));
    const middle = y + height / 2;
    await page.mouse.click(x + width / 2, middle);
    await expect.poll(() => getTime(audio)).toBeCloseTo(3.2, 0);
    await leave(page);
    await checkpoint('music-slider-clicked', player);
    expect(getCenter(await getBox(slider)).x).toBeCloseTo(x + width / 2, -1);

    await page.mouse.move(x + width / 2, middle);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.8, middle, { steps: 4 });
    await checkpoint('music-slider-drag', player);
    await page.mouse.up();
    await expect.poll(() => getTime(audio)).toBeCloseTo(5.1, 0);
    expect(await getText(time)).toContain('00:05');
    const value = Number(await slider.getAttribute('aria-valuenow'));
    await slider.focus();
    await page.keyboard.press('ArrowLeft');
    await expect
      .poll(async () => Number(await slider.getAttribute('aria-valuenow')))
      .toBeLessThan(value);
    await leave(page);
    await checkpoint('music-slider-focus', player);
  });

  test('without a cover, with a broken one, in an answer, on a phone', async ({
    openStory,
  }) => {
    const page = await openStory(item('music-without-cover'));
    const { player, toggle } = getParts(page);
    await toggle.waitFor();
    await checkpoint('music-no-cover', getContent(page));
    expect(await player.locator('img').count()).toBe(0);
    const badge = player.locator('[aria-hidden]').first();
    const { width: badgeWidth } = await getBox(badge);
    await page.setViewportSize(phone);
    await checkpoint('music-no-cover-phone', getContent(page));
    expect((await getBox(badge)).width).toBeLessThan(badgeWidth);

    const broken = await openStory(item('music'), { theme: 'light' });
    const parts = getParts(broken);
    await parts.toggle.waitFor();
    await checkpoint('music-light', getContent(broken));
    await setPlayerProps(broken, { coverSrc: 'data:image/png;base64,AAAA' });
    await parts.player.locator('img').waitFor({ state: 'detached' });
    await checkpoint('music-broken-cover', getContent(broken));

    const answer = await openStory(item('music'), {
      args: 'variant:assistant',
    });
    await getParts(answer).toggle.waitFor();
    await checkpoint('music-answer', getContent(answer));
    const { width } = await getBox(getParts(answer).player);
    const widths = [width];
    for (const size of [800, 375]) {
      await answer.setViewportSize({ width: size, height: 800 });
      await checkpoint(`music-answer-${size}`, getContent(answer));
      widths.push((await getBox(getParts(answer).player)).width);
    }
    expect(new Set(widths).size).toBe(3);
  });

  test('loading: a skeleton, then a player that waits', async ({
    openStory,
  }) => {
    const page = await openStory(item('music'), { args: 'variant:assistant' });
    const { player, toggle, slider } = getParts(page);
    await toggle.waitFor();
    // The duration is known, the file is asked for again.
    await setPlayerProps(page, { isLoading: true });
    await expect.poll(() => toggle.isDisabled()).toBe(true);
    await slider.hover({ force: true });
    await checkpoint('music-loading', player);
    expect(await getStyle(slider, 'cursor')).toBe('not-allowed');

    await page.route('**/*.wav*', () => {});
    await setPlayerProps(page, { isLoading: true, src: '/never.wav' });
    await toggle.waitFor({ state: 'detached' });
    await leave(page);
    await checkpoint('music-skeleton', player);
    await setPlayerProps(page, {
      isLoading: true,
      src: '/never.wav',
      coverSrc: undefined,
    });
    await checkpoint('music-skeleton-no-cover', player);
  });
});

describe('voice', () => {
  const getParts = (page: Page) => {
    const audio = page.locator('audio');
    const root = audio.locator('xpath=..');
    const main = root.locator('xpath=./div[1]');
    return {
      root,
      audio,
      main,
      toggle: main.getByRole('button').first(),
      waves: main.locator('xpath=./*[local-name()="svg"]'),
      text: main.getByRole('button').last(),
      duration: main.locator('xpath=./span'),
    };
  };

  test('plays and pauses, a click on the waves seeks', async ({
    openStory,
  }) => {
    const page = await openStory(item('voice'));
    const { root, audio, toggle, waves, duration } = getParts(page);
    await expect.poll(() => getStyle(toggle, 'cursor')).toBe('pointer');
    await leave(page);
    await checkpoint('voice-idle', getContent(page));
    expect(await getText(duration)).toBe('00:06');
    const icon = await getIcon(toggle);
    await toggle.hover();
    await checkpoint('voice-hover', root);
    await toggle.click();
    await expect.poll(() => isPaused(audio)).toBe(false);
    await holdAt(audio, 3);
    await leave(page);
    await checkpoint('voice-playing', getContent(page));
    expect(await getIcon(toggle)).not.toBe(icon);
    expect(await getText(duration)).toBe('00:03');
    // The played part of the waves.
    expect(await getStyle(waves.locator('g > rect').last(), 'transform')).toBe(
      'matrix(0.5, 0, 0, 1, 0, 0)',
    );
    await toggle.click();
    await expect.poll(() => getIcon(toggle)).toBe(icon);
    expect(await isPaused(audio)).toBe(true);

    const { width, height } = await getBox(waves);
    await waves.click({ position: { x: width / 4, y: height / 2 } });
    await expect.poll(() => isPaused(audio)).toBe(false);
    await expect.poll(() => getText(duration)).toBe('00:01');
    await holdAt(audio, 1.5);
    await leave(page);
    await checkpoint('voice-seeked', root);
  });

  test('the text under it', async ({ openStory }) => {
    for (const theme of ['dark', 'light'] as const) {
      const page = await openStory(item('voice'), { theme });
      const { text, root, toggle } = getParts(page);
      await expect.poll(() => getStyle(toggle, 'cursor')).toBe('pointer');
      const icon = await getIcon(text);
      const { height } = await getBox(root);
      await text.click();
      await leave(page);
      await checkpoint(`voice-text-${theme}`, page.locator('body'));
      const words = page.getByText(/^Beep, Beep/);
      expect(await getIcon(text)).not.toBe(icon);
      expect((await getBox(root)).height).toBeGreaterThan(height + 40);
      await words.evaluate((node) => {
        window.getSelection()!.selectAllChildren(node);
      });
      await checkpoint(`voice-text-selected-${theme}`, root);
      await text.click();
      await words.waitFor({ state: 'detached' });
      expect((await getBox(root)).height).toBeCloseTo(height, 0);
    }
  });

  test('loading, in a green bubble', async ({ openStory }) => {
    const page = await openStory(item('voice'));
    const { main, toggle, audio } = getParts(page);
    await setPlayerProps(page, { isLoading: true });
    await expect.poll(() => getStyle(main, 'cursor')).toBe('progress');
    expect(await getStyle(toggle, 'cursor')).toBe('progress');
    await toggle.click();
    await leave(page);
    await checkpoint('voice-loading', getContent(page));
    expect(await isPaused(audio)).toBe(true);
    await setPlayerProps(page, { isLoading: false });
    await setArgs(page, { color: 'green' });
    await expect.poll(() => getStyle(main, 'cursor')).toBe('pointer');
    await checkpoint('voice-green', getContent(page));
  });
});

test('reduced motion: nothing moves in the players', async ({ openStory }) => {
  const still = { reducedMotion: 'reduce' } as const;
  const music = await openStory(item('music'));
  await music.emulateMedia(still);
  const toggle = music.getByRole('group').getByRole('button');
  await toggle.waitFor();
  const { width } = await getBox(toggle);
  await toggle.hover();
  await checkpoint('music-reduced-motion', getContent(music));
  expect((await getBox(toggle)).width).toBe(width);
  expect(await getStyle(toggle, 'transition-duration')).toBe('0s');

  const video = await openStory(item('video'));
  await video.emulateMedia(still);
  const player = video.getByRole('group', { name: 'Видеоплеер' });
  const play = player.getByRole('button', { name: 'Воспроизвести' }).first();
  await play.waitFor();
  await player.evaluate((node) => {
    (node as HTMLElement).style.setProperty('--video-buffered', '0.8');
  });
  await play.hover();
  await checkpoint('video-reduced-motion', player);
  expect(await getStyle(play, 'transform')).toBe('none');
  expect(await getStyle(play, 'transition-duration')).toBe('0s');
});

describe('files', () => {
  test('cards over the bubble: hover, long names', async ({ openStory }) => {
    const page = await openStory(item('files'));
    const card = page.getByText('dogovor_arendy.pdf').locator('xpath=../..');
    const files = card.locator('xpath=..');
    await leave(page);
    await checkpoint('files', files);
    const border = await getStyle(card, 'border-top-color');
    await card.hover();
    await checkpoint('files-hover', files);
    expect(await getStyle(card, 'border-top-color')).not.toBe(border);
    expect(await getStyle(card, 'cursor')).toBe('pointer');
    // The end of a name with its extension.
    expect(await files.getByText(/archive\.docx$/).innerText()).toBe(
      '...thubfile_bothubfile_archive.docx',
    );
    const tiles = files.locator('[aria-hidden]');
    expect(await tiles.allInnerTexts()).toEqual(['PDF', 'XLS', 'DOCX', 'SVG']);
    const colors = await tiles.evaluateAll((nodes) =>
      nodes.map((node) => getComputedStyle(node).color),
    );
    expect(new Set(colors).size).toBe(4);
    // At the right edge, as the bubble.
    const [cardBox, content] = await Promise.all([
      getBox(card),
      getBox(getContent(page).locator('xpath=../../..')),
    ]);
    expect(cardBox.x + cardBox.width).toBeCloseTo(content.x + content.width, 0);
  });

  test('a link and a picture: focus, a click', async ({ openStory }) => {
    const page = await openStory(item('files'), { offline: true });
    await page.evaluate(() => {
      const storyId = new URLSearchParams(window.location.search).get('id')!;
      interface Element {
        props: { children: Element[] };
      }
      const { attachments } =
        window.__STORYBOOK_PREVIEW__.storyStoreValue.args.get(storyId) as {
          attachments: Element;
        };
      const [first, second, ...rest] = attachments.props.children;
      window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
        storyId,
        updatedArgs: {
          attachments: {
            ...attachments,
            props: {
              children: [
                { ...first, props: { ...first.props, href: '#file' } },
                {
                  ...second,
                  props: {
                    ...second.props,
                    name: 'photo.png',
                    href: '#photo',
                    preview: 'https://pictures.test/photo.png',
                  },
                },
                ...rest,
              ],
            },
          },
        },
      });
    });
    const photo = page.getByRole('link', { name: /^photo.png/ });
    await photo.waitFor();
    const files = photo.locator('xpath=..');
    const file = page.getByRole('link', { name: /^dogovor/ });
    await page.keyboard.press('Tab');
    expect(await hasFocus(file)).toBe(true);
    await checkpoint('files-focus', files);
    expect(await getStyle(file, 'outline-style')).toBe('solid');
    const picture = photo.locator('img');
    expect(await getStyles(picture, ['object-fit'])).toEqual({
      'object-fit': 'cover',
    });
    await photo.click();
    expect(new URL(page.url()).hash).toBe('#photo');
  });

  test('an answer, a phone', async ({ openStory }) => {
    const page = await openStory(item('files'), {
      ...touchPhone,
      args: 'variant:assistant',
    });
    await checkpoint('files-answer-phone', page.locator('body'));
    const card = page.getByText('dogovor_arendy.pdf').locator('xpath=../..');
    expect((await getBox(card)).x).toBe(16);
    await setArgs(page, { variant: 'user' });
    await page.setViewportSize({ width: 300, height: 800 });
    await checkpoint('files-narrow', page.locator('body'));
    const long = page.getByText(/archive\.docx$/).locator('xpath=../..');
    expect((await getBox(long)).width).toBeLessThanOrEqual(268);
  });
});
