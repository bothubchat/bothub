import React, { createRef } from 'react';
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
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { TestProvider } from '@/ui/tests/TestProvider';
import { MessageProvider } from '../context';
import { MessageMusic, MessageMusicProps } from '.';
import classes from './styles.module.scss';

const music = (props: Partial<MessageMusicProps> = {}) => (
  <MessageMusic
    src="https://cdn.bothub.chat/song.mp3"
    title="Song"
    {...props}
  />
);

const getAudio = (container: HTMLElement) =>
  container.querySelector('audio') as HTMLAudioElement;

const loadMetadata = (container: HTMLElement) => {
  const audio = getAudio(container);
  Object.defineProperty(audio, 'duration', {
    configurable: true,
    value: 120,
  });
  fireEvent.loadedMetadata(audio);
};

const playButton = () => screen.getByRole('button', { name: 'Play' });

const clickPlay = async () => {
  await act(async () => {
    fireEvent.click(playButton());
  });
};

describe('MessageMusic', () => {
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
    vi.restoreAllMocks();
  });

  test('calls play synchronously even when checkAlive is async', () => {
    const checkAlive = vi.fn(() => new Promise<boolean>(() => {}));
    const { container } = customRender(music({ checkAlive }));
    loadMetadata(container);

    fireEvent.click(playButton());

    expect(play).toHaveBeenCalledTimes(1);
    expect(checkAlive).toHaveBeenCalledTimes(1);
  });

  test('refreshes a dead src and resumes playback with the new one', async () => {
    const refreshSrc = vi.fn();
    const checkAlive = vi.fn().mockResolvedValue(false);
    const { container, rerender } = customRender(
      music({ checkAlive, refreshSrc }),
    );
    loadMetadata(container);

    await clickPlay();

    expect(pause).toHaveBeenCalled();
    expect(refreshSrc).toHaveBeenCalledTimes(1);

    play.mockClear();
    rerender(
      <TestProvider>
        {music({
          checkAlive,
          refreshSrc,
          src: 'https://cdn.bothub.chat/song-new.mp3',
        })}
      </TestProvider>,
    );

    expect(play).toHaveBeenCalledTimes(1);
  });

  test('handles a rejected play() without an unhandled rejection', async () => {
    play.mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    const { container } = customRender(music());
    loadMetadata(container);

    await clickPlay();

    expect(play).toHaveBeenCalledTimes(1);
    expect(playButton()).toBeTruthy();
  });

  test('leaves the skeleton and refreshes the src after a load error', async () => {
    const refreshSrc = vi.fn();
    const { container } = customRender(music({ refreshSrc }));
    const audio = getAudio(container);
    expect(screen.queryByRole('button', { name: 'Play' })).toBeNull();

    Object.defineProperty(audio, 'error', {
      configurable: true,
      value: { code: 2 },
    });
    fireEvent.error(audio);

    expect(playButton()).toBeTruthy();

    await clickPlay();

    expect(refreshSrc).toHaveBeenCalledTimes(1);
    expect(play).not.toHaveBeenCalled();
  });

  test('renders the classes of the SCSS module', () => {
    expect(Object.keys(classes)).toEqual([
      'with-cover',
      'without-cover',
      'root',
      'audio',
      'cover',
      'cover-image',
      'icon-badge',
      'content',
      'meta',
      'title',
      'time',
      'text-assistant',
      'text-user',
      'player-row',
      'control-button',
      'slider-wrap',
      'slider',
      'slider-disabled',
      'skeleton',
      'skeleton-with-cover',
      'skeleton-without-cover',
    ]);

    const { container } = customRender(music({ coverSrc: 'cover.png' }));
    const root = screen.getByRole('group', { name: 'Music: Song' });
    const audio = getAudio(container);

    expect(root).toBe(container.firstElementChild);
    expect(root.className).toBe(
      'bh-message-music bh-message-music__with-cover',
    );
    expect(audio).toHaveClass('bh-message-music__audio');
    expect(audio.nextElementSibling?.className).toBe(
      'bh-skeleton bh-skeleton__rounded bh-message-music__skeleton bh-message-music__skeleton-with-cover',
    );

    loadMetadata(container);
    const cover = screen.getByRole('img', { name: 'Song' });
    const content = root.lastElementChild!;
    const [meta, row, sliderWrap] = Array.from(content.children);

    expect(cover).toHaveClass('bh-message-music__cover-image');
    expect(cover.parentElement).toHaveClass('bh-message-music__cover');
    expect(content).toHaveClass('bh-message-music__content');
    expect(meta).toHaveClass('bh-message-music__meta');
    expect(screen.getByText('Song')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-message-music__title',
      'bh-message-music__text-user',
    );
    expect(row).toHaveClass('bh-message-music__player-row');
    expect(playButton()).toHaveClass(
      'bh-button__secondary',
      'bh-message-music__control-button',
    );
    expect(screen.getByText('00:00 / 02:00')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-message-music__time',
      'bh-message-music__text-user',
    );
    expect(sliderWrap).toHaveClass('bh-message-music__slider-wrap');
    // The selectors of the module rely on the classes of rc-slider.
    const slider = sliderWrap.firstElementChild!;
    expect(slider).toHaveClass('rc-slider', 'bh-message-music__slider');
    expect(slider).not.toHaveClass('bh-message-music__slider-disabled');
    ['rail', 'track', 'handle'].forEach((part) =>
      expect(slider.querySelector(`.rc-slider-${part}`), part).not.toBeNull(),
    );

    // A cover that fails to load: the badge with a note.
    fireEvent.error(cover);
    expect(root.className).toBe(
      'bh-message-music bh-message-music__without-cover',
    );
    expect(audio.nextElementSibling).toHaveClass(
      'bh-message-music__icon-badge',
    );
  });

  test('the variant of the message and a disabled slider are classes', () => {
    const { container } = customRender(
      <MessageProvider
        variant="assistant"
        color="default"
        typing={false}
      >
        {music({ isLoading: true })}
      </MessageProvider>,
    );

    expect(getAudio(container).nextElementSibling).toHaveClass(
      'bh-message-music__skeleton-without-cover',
    );
    loadMetadata(container);

    expect(screen.getByText('Song')).toHaveClass(
      'bh-message-music__text-assistant',
    );
    expect(screen.getByText('00:00 / 02:00')).toHaveClass(
      'bh-message-music__text-assistant',
    );
    expect(playButton()).toBeDisabled();
    expect(container.querySelector('.rc-slider')).toHaveClass(
      'bh-message-music__slider',
      'bh-message-music__slider-disabled',
    );
  });

  test('passes className, style, ref and the props of the root', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = customRender(
      music({
        ref,
        className: 'custom',
        style: { opacity: 0.5 },
        id: 'player',
      }),
    );
    const root = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(root);
    expect(root.className).toBe(
      'bh-message-music bh-message-music__without-cover custom',
    );
    expect(root.style.opacity).toBe('0.5');
    expect(root.id).toBe('player');
  });

  test('a styled() wrapper styles the player, `forwardedAs` picks its element', () => {
    const Wrapped = styled(MessageMusic)`
      max-width: 300px;
    `;
    const { container } = customRender(
      <Wrapped
        forwardedAs="section"
        src="https://cdn.bothub.chat/song.mp3"
      />,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(root.tagName).toBe('SECTION');
    expect(root.classList.length).toBeGreaterThan(2);
    expect(getComputedStyle(root).maxWidth).toBe('300px');
  });

  test('the rules of the player win over those of Button and Skeleton', () => {
    const { container } = customRender(music());
    // `width: var(…)` of Skeleton, whose CSS comes first.
    expect(
      getComputedStyle(container.querySelector('.bh-skeleton')!).width,
    ).toBe('100%');

    loadMetadata(container);
    // `border-radius: 8px` of Button.
    expect(getComputedStyle(playButton()).borderRadius).toBe('50%');
    expect(getComputedStyle(playButton()).transition).toContain('160ms');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(<TestProvider>{music()}</TestProvider>),
      );

      expect(html).toContain('bh-message-music__skeleton');
      expect(sheet.getStyleTags()).not.toMatch(/rc-slider|720px|480px/);
    } finally {
      sheet.seal();
    }
  });
});
