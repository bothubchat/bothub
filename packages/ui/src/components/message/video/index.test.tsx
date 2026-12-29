import React from 'react';
import {
  describe,
  test,
  expect,
  vi,
  beforeEach,
  afterEach,
  type MockInstance,
} from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { customRender } from '@/ui/tests';
import { TestProvider } from '@/ui/tests/TestProvider';
import { MessageVideo, MessageVideoProps } from '.';
import classes from './styles.module.scss';
import speedClasses from './speed/styles.module.scss';
import timeLineClasses from './timeline/styles.module.scss';
import { VIDEO_CONTROLS_HIDE_DELAY } from './utils';
import volumeClasses from './volume/styles.module.scss';

const DURATION = 600;

const video = (props: Partial<MessageVideoProps> = {}) => (
  <MessageVideo
    src="https://cdn.bothub.chat/video.mp4"
    {...props}
  />
);

const setTime = (videoEl: HTMLVideoElement, currentTime: number) => {
  Object.defineProperty(videoEl, 'currentTime', {
    configurable: true,
    writable: true,
    value: currentTime,
  });
};

const defineValue = (
  videoEl: HTMLVideoElement,
  name: keyof HTMLVideoElement,
  value: unknown,
) => {
  Object.defineProperty(videoEl, name, { configurable: true, value });
};

const renderReady = (
  props: Partial<MessageVideoProps> = {},
  onCommit?: () => void,
  size: { width: number; height: number } = { width: 1920, height: 1080 },
) => {
  const result = customRender(
    <React.Profiler
      id="video"
      onRender={(_, phase) => {
        if (phase !== 'mount') onCommit?.();
      }}
    >
      {video(props)}
    </React.Profiler>,
  );
  const videoEl = result.container.querySelector('video') as HTMLVideoElement;
  defineValue(videoEl, 'duration', DURATION);
  defineValue(videoEl, 'videoWidth', size.width);
  defineValue(videoEl, 'videoHeight', size.height);
  setTime(videoEl, 0);
  fireEvent.loadedMetadata(videoEl);

  const playerEl = videoEl.parentElement as HTMLElement;

  return { ...result, videoEl, playerEl };
};

const progressOf = (playerEl: HTMLElement) =>
  playerEl.style.getPropertyValue('--video-progress');

describe('MessageVideo', () => {
  let play: MockInstance<HTMLMediaElement['play']>;
  let pause: MockInstance<HTMLMediaElement['pause']>;

  beforeEach(() => {
    play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test('moves progress without new classes or re-renders', () => {
    let commits = 0;
    const { videoEl, playerEl } = renderReady({}, () => {
      commits++;
    });
    const { className } = playerEl;
    const styleText = () =>
      [...document.querySelectorAll('style')]
        .map((style) => style.textContent)
        .join('');
    const css = styleText();

    commits = 0;
    for (let time = 0.25; time < 1; time += 0.25) {
      setTime(videoEl, time);
      fireEvent.timeUpdate(videoEl);
    }

    expect(playerEl.className).toBe(className);
    expect(styleText()).toBe(css);
    expect(progressOf(playerEl)).toBe(String(0.75 / DURATION));
    expect(commits).toBe(0);
    expect(screen.getByText('0:00 / 10:00')).toBeTruthy();

    setTime(videoEl, 61);
    fireEvent.timeUpdate(videoEl);

    expect(screen.getByText('1:01 / 10:00')).toBeTruthy();
    expect((screen.getByLabelText('Перемотка') as HTMLInputElement).value).toBe(
      '61',
    );
  });

  test('seeks with the timeline input', () => {
    const { videoEl, playerEl } = renderReady();
    const seek = screen.getByLabelText('Перемотка') as HTMLInputElement;

    expect(seek.getAttribute('aria-valuetext')).toBe('0:00 / 10:00');

    fireEvent.change(seek, { target: { value: '150' } });

    expect(videoEl.currentTime).toBe(150);
    expect(progressOf(playerEl)).toBe('0.25');
    expect(screen.getByText('2:30 / 10:00')).toBeTruthy();
  });

  test('plays, seeks and mutes from the keyboard', () => {
    const { videoEl, playerEl } = renderReady();

    fireEvent.keyDown(playerEl, { key: ' ', code: 'Space' });
    expect(play).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(playerEl, { key: 'ArrowRight', code: 'ArrowRight' });
    expect(videoEl.currentTime).toBe(5);

    fireEvent.keyDown(playerEl, { key: '5', code: 'Digit5' });
    expect(videoEl.currentTime).toBe(DURATION / 2);

    // The key's place, not its letter: "ь" is M in the Russian layout.
    fireEvent.keyDown(playerEl, { key: 'ь', code: 'KeyM' });
    expect(videoEl.muted).toBe(true);

    fireEvent.keyDown(playerEl, { key: 'ArrowRight', ctrlKey: true });
    expect(videoEl.currentTime).toBe(DURATION / 2);
  });

  test('leaves Space to a focused button', () => {
    renderReady();
    const fullscreen = screen.getByRole('button', { name: 'Во весь экран' });

    fireEvent.keyDown(fullscreen, { key: ' ', code: 'Space' });

    expect(play).not.toHaveBeenCalled();
  });

  test('sets the volume from the slider and mutes from the icon', () => {
    const { videoEl } = renderReady();

    fireEvent.change(screen.getByLabelText('Громкость'), {
      target: { value: '40' },
    });
    expect(videoEl.volume).toBe(0.4);
    expect(videoEl.muted).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Выключить звук' }));
    expect(videoEl.muted).toBe(true);
    expect((screen.getByLabelText('Громкость') as HTMLInputElement).value).toBe(
      '0',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Включить звук' }));
    expect(videoEl.muted).toBe(false);
    expect(videoEl.volume).toBe(0.4);
  });

  test('picks a playback rate from the menu', () => {
    const { videoEl } = renderReady();

    fireEvent.click(screen.getByRole('button', { name: /^Скорость 1×$/ }));
    const faster = screen.getByRole('menuitemradio', { name: /^1[.,]5×$/ });
    fireEvent.click(faster);

    expect(videoEl.playbackRate).toBe(1.5);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(
      screen.getByRole('button', { name: /^Скорость 1[.,]5×$/ }),
    ).toBeTruthy();
  });

  test('closes the rate menu on Escape without seeking', () => {
    const { videoEl } = renderReady();

    fireEvent.click(screen.getByRole('button', { name: /^Скорость/ }));
    const menu = screen.getByRole('menu');
    fireEvent.keyDown(menu, { key: 'ArrowRight', code: 'ArrowRight' });
    fireEvent.keyDown(menu, { key: 'Escape', code: 'Escape' });

    expect(videoEl.currentTime).toBe(0);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  test('takes the proportions of a vertical video', () => {
    const { playerEl } = renderReady({}, undefined, {
      width: 1080,
      height: 1920,
    });

    expect(playerEl.style.getPropertyValue('--video-aspect')).toBe(
      String(1080 / 1920),
    );
  });

  test('shows the error with a retry that asks for a new src', () => {
    const refreshSrc = vi.fn();
    const { videoEl } = renderReady({ refreshSrc });
    defineValue(videoEl, 'error', { code: 4 });

    fireEvent.error(videoEl);

    expect(screen.getByRole('alert').textContent).toContain(
      'Не удалось загрузить видео',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Повторить' }));

    expect(refreshSrc).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  test('takes custom labels', () => {
    renderReady({ labels: { player: 'Video player', seek: 'Seek' } });

    expect(screen.getByRole('group', { name: 'Video player' })).toBeTruthy();
    expect(screen.getByLabelText('Seek')).toBeTruthy();
  });

  test('calls play synchronously even when checkAlive is async', () => {
    const checkAlive = vi.fn(() => new Promise<boolean>(() => {}));
    const { videoEl } = renderReady({ checkAlive });

    fireEvent.click(videoEl);

    expect(play).toHaveBeenCalledTimes(1);
    expect(checkAlive).toHaveBeenCalledTimes(1);
  });

  test('refreshes a dead src and resumes playback with the new one', async () => {
    const refreshSrc = vi.fn();
    const checkAlive = vi.fn().mockResolvedValue(false);
    const { videoEl, rerender } = renderReady({ checkAlive, refreshSrc });

    await act(async () => {
      fireEvent.click(videoEl);
    });

    expect(pause).toHaveBeenCalled();
    expect(refreshSrc).toHaveBeenCalledTimes(1);

    play.mockClear();
    rerender(
      <TestProvider>
        <React.Profiler
          id="video"
          onRender={() => {}}
        >
          {video({
            checkAlive,
            refreshSrc,
            src: 'https://cdn.bothub.chat/video-new.mp4',
          })}
        </React.Profiler>
      </TestProvider>,
    );

    expect(play).toHaveBeenCalledTimes(1);
  });

  test('handles a rejected play() without an unhandled rejection', async () => {
    play.mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    const { videoEl } = renderReady();

    await act(async () => {
      fireEvent.click(videoEl);
    });

    expect(play).toHaveBeenCalledTimes(1);
  });

  test('renders the classes of the SCSS modules', () => {
    expect(Object.keys(classes)).toEqual([
      'button',
      'button-desktop',
      'speed-button',
      'speed-text',
      'bar',
      'spacer',
      'time',
      'controls',
      'controls-visible',
      'controls-full-screen',
      'center',
      'center-visible',
      'center-play',
      'big-play',
      'badge',
      'shade',
      'shade-ended',
      'shade-controls',
      'replay',
      'replay-text',
      'spinner',
      'spin',
      'mini-progress',
      'mini-progress-visible',
      'error',
      'error-icon',
      'error-text',
      'error-title',
      'error-description',
      'skeleton',
      'video',
      'root',
      'cursor-hidden',
      'full-screen',
    ]);

    const { videoEl, playerEl } = renderReady({ downloadVideo: () => {} });
    const button = (name: string | RegExp) =>
      screen
        .getAllByRole('button', { name, hidden: true })
        .map((el) => el.className);

    expect(playerEl.className).toBe('bh-message-video');
    expect(videoEl).toHaveClass('bh-message-video__video');
    expect(videoEl.nextElementSibling?.className).toBe(
      'bh-message-video__shade',
    );
    // The big button of a video that hasn't started, the middle one of touch
    // devices and the one in the controls.
    expect(button('Воспроизвести')).toEqual([
      'bh-message-video__big-play',
      'bh-message-video__button bh-message-video__center-play',
      'bh-message-video__button bh-message-video__button-desktop',
    ]);
    expect(button('Назад на 10 секунд')).toEqual(['bh-message-video__button']);
    expect(button(/^Скорость/)).toEqual([
      'bh-message-video__button bh-message-video__speed-button',
    ]);
    expect(button('Скачать видео')).toEqual(['bh-message-video__button']);
    expect(screen.getByText('10:00')).toHaveClass(
      'bh-typography__body-xs-medium',
      'bh-message-video__badge',
    );
    expect(screen.getByText('0:00 / 10:00')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-message-video__time',
    );
    expect(
      screen.getByRole('button', { name: 'Выключить звук' }).parentElement,
    ).toHaveClass(volumeClasses.root);
    expect(screen.getByLabelText('Громкость')).toHaveClass(volumeClasses.input);
    expect(screen.getByLabelText('Громкость').parentElement).toHaveClass(
      volumeClasses.slider,
    );

    const timeLine = screen.getByLabelText('Перемотка').parentElement!;
    expect(timeLine.className).toBe('bh-message-video-timeline');
    expect(
      Array.from(timeLine.children).map((el) => el.classList.item(0)),
    ).toEqual([
      timeLineClasses.rail,
      timeLineClasses.thumb,
      'bh-typography',
      timeLineClasses.input,
    ]);
    expect(timeLine.children[2]).toHaveClass(
      'bh-typography__body-xs-medium',
      timeLineClasses.preview,
    );
  });

  test('the state of the playback is classes', () => {
    vi.useFakeTimers();
    const { container, videoEl, playerEl } = renderReady();
    const classOf = (part: string) =>
      container.querySelector(`.bh-message-video__${part}`)?.className;

    expect(classOf('controls')).toBe('bh-message-video__controls');
    expect(classOf('center')).toBe('bh-message-video__center');
    expect(classOf('mini-progress')).toBe('bh-message-video__mini-progress');

    // Playing with the controls on screen.
    fireEvent.play(videoEl);
    expect(playerEl.className).toBe('bh-message-video');
    expect(classOf('controls')).toBe(
      'bh-message-video__controls bh-message-video__controls-visible',
    );
    expect(classOf('center')).toBe(
      'bh-message-video__center bh-message-video__center-visible',
    );
    expect(classOf('shade')).toBe(
      'bh-message-video__shade bh-message-video__shade-controls',
    );
    expect(classOf('mini-progress')).toBe('bh-message-video__mini-progress');

    // Some time without the pointer: the controls and the cursor hide.
    act(() => {
      vi.advanceTimersByTime(VIDEO_CONTROLS_HIDE_DELAY);
    });
    expect(playerEl.className).toBe(
      'bh-message-video bh-message-video__cursor-hidden',
    );
    expect(classOf('controls')).toBe('bh-message-video__controls');
    expect(classOf('shade')).toBe('bh-message-video__shade');
    expect(classOf('mini-progress')).toBe(
      'bh-message-video__mini-progress bh-message-video__mini-progress-visible',
    );

    fireEvent.ended(videoEl);
    fireEvent.pause(videoEl);
    expect(classOf('shade')).toBe(
      'bh-message-video__shade bh-message-video__shade-ended bh-message-video__shade-controls',
    );
    expect(classOf('center')).toBe('bh-message-video__center');
    expect(classOf('replay')).toBe('bh-message-video__replay');
    expect(classOf('replay-text')).toContain('bh-typography__body-m-semibold');
  });

  test('shows the spinner of a long stall', () => {
    vi.useFakeTimers();
    const { videoEl } = renderReady();
    fireEvent.play(videoEl);
    fireEvent.waiting(videoEl);
    expect(screen.queryByRole('status')).toBeNull();

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(screen.getByRole('status')).toHaveClass('bh-message-video__spinner');
  });

  test('fullscreen is a class of the player and its parts', () => {
    const { container, playerEl } = renderReady();
    try {
      Object.defineProperty(document, 'fullscreenElement', {
        configurable: true,
        get: () => playerEl,
      });
      fireEvent(document, new Event('fullscreenchange'));
      fireEvent.click(screen.getByRole('button', { name: /^Скорость/ }));

      expect(playerEl.className).toBe(
        'bh-message-video bh-message-video__full-screen',
      );
      expect(
        container.querySelector('.bh-message-video__controls')?.className,
      ).toBe(
        'bh-message-video__controls bh-message-video__controls-full-screen',
      );
      expect(screen.getByLabelText('Перемотка').parentElement?.className).toBe(
        'bh-message-video-timeline bh-message-video-timeline__full-screen',
      );
      expect(screen.getByRole('menu').className).toBe(
        'bh-message-video-speed bh-message-video-speed__full-screen',
      );
      expect(screen.getByText('0:00 / 10:00')).toHaveClass(
        'bh-typography__body-m-medium',
      );
      expect(container.querySelector(`.${classes['speed-text']}`)).toHaveClass(
        'bh-typography__body-m-semibold',
      );
    } finally {
      Reflect.deleteProperty(document, 'fullscreenElement');
    }
  });

  test('the chosen rate has the selected class', () => {
    renderReady();
    fireEvent.click(screen.getByRole('button', { name: /^Скорость 1×$/ }));

    const options = screen.getAllByRole('menuitemradio');
    const selected = options.filter((option) =>
      option.classList.contains(speedClasses['option-selected']),
    );

    expect(screen.getByRole('menu').className).toBe('bh-message-video-speed');
    options.forEach((option) => {
      expect(option).toHaveClass(speedClasses.option);
      expect(option.firstElementChild).toHaveClass(
        'bh-typography__body-m-medium',
        speedClasses['option-text'],
      );
    });
    expect(selected).toEqual([
      screen.getByRole('menuitemradio', { name: '1×' }),
    ]);
    expect(selected[0].lastElementChild).toHaveClass(speedClasses.check);
  });

  test('scrubbing marks the timeline until the pointer is up', () => {
    renderReady();
    const timeLine = screen.getByLabelText('Перемотка').parentElement!;

    fireEvent.pointerDown(timeLine);
    expect(timeLine.getAttribute('data-scrubbing')).toBe('true');

    fireEvent.pointerUp(window);
    expect(timeLine.getAttribute('data-scrubbing')).toBeNull();
  });

  test('the rules of the player win over those of Typography and Skeleton', () => {
    const { container, videoEl } = renderReady();
    defineValue(videoEl, 'error', { code: 4 });
    fireEvent.error(videoEl);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('bh-message-video__error');
    // `text-align: left` of Typography, whose CSS comes first.
    expect(
      getComputedStyle(screen.getByText('Не удалось загрузить видео'))
        .textAlign,
    ).toBe('center');
    expect(
      getComputedStyle(
        screen.getByText('Ссылка устарела или пропало соединение'),
      ).textAlign,
    ).toBe('center');

    cleanup();
    const loading = customRender(video());
    const skeleton = loading.container.querySelector('.bh-skeleton')!;
    expect(container).not.toBe(loading.container);
    expect(skeleton).toHaveClass(
      'bh-skeleton__rectangular',
      'bh-message-video__skeleton',
    );
    expect(getComputedStyle(skeleton).position).toBe('absolute');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(<TestProvider>{video()}</TestProvider>),
      );

      expect(html).toContain('bh-message-video__skeleton');
      expect(sheet.getStyleTags()).not.toMatch(
        /aspect-ratio|color-mix|--video-/,
      );
    } finally {
      sheet.seal();
    }
  });
});
