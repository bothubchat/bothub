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
import { ColorSchemeNamesArray, Theme, ThemeProvider } from '@/ui/theme';
import { THEMES } from '@/ui/theme/themes';
import { withThemeTokens } from '@/ui/theme/tokens';
import { isBright } from '@/ui/utils';
import { MessageProvider } from '../context';
import { MessageColor } from '../types';
import { MessageVoice, MessageVoiceProps } from '.';
import classes from './styles.module.scss';

const WAVE_DATA = [10, 50, 90];

const voice = (props: Partial<MessageVoiceProps> = {}) => (
  <MessageVoice
    src="https://cdn.bothub.chat/voice.webm"
    waveData={WAVE_DATA}
    duration={6}
    disableTranscription
    {...props}
  />
);

const getAudio = (container: HTMLElement) =>
  container.querySelector('audio') as HTMLAudioElement;

const clickToggle = async () => {
  await act(async () => {
    fireEvent.click(screen.getAllByRole('button')[0]);
  });
};

describe('MessageVoice', () => {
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

  test('plays without checkAlive', async () => {
    const { container } = customRender(voice());
    fireEvent.canPlayThrough(getAudio(container));

    await clickToggle();

    expect(play).toHaveBeenCalledTimes(1);
  });

  test('plays before the audio is buffered', async () => {
    customRender(voice());

    await clickToggle();

    expect(play).toHaveBeenCalledTimes(1);
  });

  test('does not play while loading is controlled from outside', async () => {
    customRender(voice({ isLoading: true }));

    await clickToggle();

    expect(play).not.toHaveBeenCalled();
  });

  test('calls play synchronously even when checkAlive is async', async () => {
    const checkAlive = vi.fn(() => new Promise<boolean>(() => {}));
    customRender(voice({ checkAlive }));

    fireEvent.click(screen.getAllByRole('button')[0]);

    expect(play).toHaveBeenCalledTimes(1);
    expect(checkAlive).toHaveBeenCalledTimes(1);
  });

  test('refreshes a dead src and resumes playback with the new one', async () => {
    const refreshSrc = vi.fn();
    const checkAlive = vi.fn().mockResolvedValue(false);
    const { rerender } = customRender(voice({ checkAlive, refreshSrc }));

    await clickToggle();

    expect(pause).toHaveBeenCalled();
    expect(refreshSrc).toHaveBeenCalledTimes(1);

    play.mockClear();
    rerender(
      <TestProvider>
        {voice({
          checkAlive,
          refreshSrc,
          src: 'https://cdn.bothub.chat/voice-new.webm',
        })}
      </TestProvider>,
    );

    expect(play).toHaveBeenCalledTimes(1);
  });

  test('refreshes src after a load error instead of staying in loading', async () => {
    const refreshSrc = vi.fn();
    const { container } = customRender(voice({ refreshSrc }));
    const audio = getAudio(container);

    Object.defineProperty(audio, 'error', {
      configurable: true,
      value: { code: 2 },
    });
    fireEvent.error(audio);

    await clickToggle();

    expect(refreshSrc).toHaveBeenCalledTimes(1);
    expect(play).not.toHaveBeenCalled();
  });

  test('does not refresh in a loop when the new src fails too', async () => {
    const refreshSrc = vi.fn();
    const { container, rerender } = customRender(voice({ refreshSrc }));

    await clickToggle();
    fireEvent.error(getAudio(container));
    expect(refreshSrc).toHaveBeenCalledTimes(1);

    rerender(
      <TestProvider>
        {voice({ refreshSrc, src: 'https://cdn.bothub.chat/voice-new.webm' })}
      </TestProvider>,
    );
    fireEvent.error(getAudio(container));

    expect(refreshSrc).toHaveBeenCalledTimes(1);
  });

  test('handles a rejected play() without an unhandled rejection', async () => {
    play.mockRejectedValue(new DOMException('blocked', 'NotAllowedError'));
    customRender(voice());

    await clickToggle();

    expect(play).toHaveBeenCalledTimes(1);
  });

  test('pauses the voice that is playing when another one starts', async () => {
    const { container } = customRender(
      <>
        {voice()}
        {voice({ src: 'https://cdn.bothub.chat/other.webm' })}
      </>,
    );
    const [, playingAudio] = container.querySelectorAll('audio');
    Object.defineProperty(playingAudio, 'paused', {
      configurable: true,
      value: false,
    });

    await clickToggle();

    expect(pause.mock.contexts).toEqual([playingAudio]);
  });
});

describe('MessageVoice progress', () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const timeUpdate = (audio: HTMLAudioElement, currentTime: number) => {
    Object.defineProperty(audio, 'currentTime', {
      configurable: true,
      value: currentTime,
    });
    fireEvent.timeUpdate(audio);
  };

  const waves = (container: HTMLElement) =>
    container.querySelector<SVGSVGElement>('svg[viewBox^="0 0 145 "]');

  const progress = (container: HTMLElement) =>
    waves(container)?.style.getPropertyValue('--voice-progress');

  test('moves progress without re-rendering on every timeupdate', () => {
    let commits = 0;
    const { container } = customRender(
      <React.Profiler
        id="voice"
        onRender={(_, phase) => {
          if (phase !== 'mount') commits++;
        }}
      >
        {voice()}
      </React.Profiler>,
    );
    const audio = getAudio(container);

    timeUpdate(audio, 0.25);
    commits = 0;
    timeUpdate(audio, 0.5);
    timeUpdate(audio, 0.75);

    expect(commits).toBe(0);
    expect(progress(container)).toBe(String(0.75 / 6));
    expect(screen.getByText('00:00')).toBeTruthy();

    timeUpdate(audio, 1.25);

    expect(commits).toBe(1);
    expect(screen.getByText('00:01')).toBeTruthy();
  });

  test('keeps progress at zero when the duration is unknown', () => {
    const { container } = customRender(voice({ duration: 0 }));

    timeUpdate(getAudio(container), 2);

    expect(progress(container)).toBe('0');
  });

  test('scales wave bars to the height', () => {
    const { container } = customRender(voice({ height: 18 }));

    const heights = [
      ...(waves(container)?.querySelectorAll('clipPath rect') ?? []),
    ].map((rect) => Number(rect.getAttribute('height')));

    expect(heights).toEqual([2, 9, 16.2]);
  });
});

describe('MessageVoice styles', () => {
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const withColor = (
    color: MessageColor,
    props: Partial<MessageVoiceProps> = {},
  ) => (
    <MessageProvider
      variant="user"
      color={color}
      typing={false}
    >
      {voice({ children: 'text', disableTranscription: false, ...props })}
    </MessageProvider>
  );

  const showText = () => {
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[buttons.length - 1]);
    return screen.getByText('text');
  };

  test('renders the classes of the SCSS module', () => {
    expect(Object.keys(classes)).toEqual([
      'root',
      'audio',
      'main',
      'main-loading',
      'toggle-button',
      'waves',
      'wave',
      'wave-colored',
      'wave-played',
      'duration',
      'duration-message',
      'duration-input',
      'text',
      'text-default',
      'text-green',
      'text-purple',
      'text-custom',
    ]);

    const { container } = customRender(withColor('default'));
    const root = container.firstElementChild!;
    const [audio, main] = Array.from(root.children);
    const [toggle, waves, duration, textToggle] = Array.from(main.children);

    expect(root.className).toBe('bh-message-voice');
    expect(audio).toHaveClass('bh-message-voice__audio');
    expect(main.className).toBe(
      'bh-message-voice__main bh-message-voice__main-loading',
    );
    expect(toggle).toHaveClass(
      'bh-button__text',
      'bh-message-voice__toggle-button',
    );
    expect(waves).toHaveClass('bh-message-voice__waves');
    expect(duration).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-message-voice__duration',
      'bh-message-voice__duration-message',
    );
    expect(textToggle).toHaveClass('bh-button__text');
    expect(textToggle).not.toHaveClass('bh-message-voice__toggle-button');

    fireEvent.canPlay(audio);
    expect(main.className).toBe('bh-message-voice__main');

    // The played part comes with the first second.
    const wave = waves.querySelector('g > rect')!;
    expect(wave.getAttribute('class')).toBe('bh-message-voice__wave');
    expect(wave.nextElementSibling).toBeNull();
    fireEvent.timeUpdate(audio);
    expect(wave.nextElementSibling?.getAttribute('class')).toBe(
      'bh-message-voice__wave-played',
    );
  });

  test('the variant is a class of the duration', () => {
    customRender(voice({ variant: 'input' }));

    expect(screen.getByText('00:06')).toHaveClass(
      'bh-message-voice__duration-input',
    );
    expect(screen.getByText('00:06')).not.toHaveClass(
      'bh-message-voice__duration-message',
    );
  });

  test('the color of the message is a class, any other a custom property', () => {
    (['default', 'green', 'purple'] as const).forEach((color) => {
      const { container } = customRender(withColor(color));

      expect(
        container.querySelector('g > rect')?.getAttribute('class'),
        color,
      ).toBe(
        color === 'default'
          ? 'bh-message-voice__wave'
          : 'bh-message-voice__wave-colored',
      );
      const text = showText();
      expect(text, color).toHaveClass(
        'bh-typography__body-m-regular',
        'bh-message-voice__text',
        `bh-message-voice__text-${color}`,
      );
      expect(text.hasAttribute('style'), color).toBe(false);
      cleanup();
    });

    customRender(withColor('#E91E63'));
    const text = showText();

    expect(text).toHaveClass('bh-message-voice__text-custom');
    expect(text.style.getPropertyValue('--bothub-message-voice-color')).toBe(
      '#E91E63',
    );
  });

  test('passes className, style, ref and the props of the root', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = customRender(
      voice({ ref, className: 'custom', style: { gap: 0 }, id: 'voice' }),
    );
    const root = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(root);
    expect(root.className).toBe('bh-message-voice custom');
    expect(root.style.gap).toBe('0');
    expect(root.id).toBe('voice');
    // `tabIndex` goes to the player inside.
    expect(root.hasAttribute('tabindex')).toBe(false);
    expect(root.children[1].getAttribute('tabindex')).toBe('0');
  });

  test('a styled() wrapper styles the player, `forwardedAs` picks its element', () => {
    const Wrapped = styled(MessageVoice)`
      width: 300px;
    `;
    const { container } = customRender(
      <Wrapped
        forwardedAs="section"
        src="https://cdn.bothub.chat/voice.webm"
        waveData={WAVE_DATA}
        duration={6}
      />,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('bh-message-voice');
    expect(getComputedStyle(root).width).toBe('300px');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(<TestProvider>{voice()}</TestProvider>),
      );

      expect(html).toContain('bh-message-voice__waves');
      expect(sheet.getStyleTags()).not.toMatch(
        /min-content|145px|--voice-progress|::selection/,
      );
    } finally {
      sheet.seal();
    }
  });

  // The player used to pick these colors from the theme on every render.
  test('the tokens are the colors it picked in every theme', () => {
    const createCustom = (
      base: Theme,
      bright: boolean,
      background: string,
      gray4: string,
    ): Theme =>
      withThemeTokens({
        ...base,
        scheme: 'custom',
        bright,
        colors: {
          ...base.colors,
          grayScale: { ...base.colors.grayScale, gray4 },
          custom: {
            ...base.colors.custom,
            message: {
              ...base.colors.custom.message,
              user: { background, text: '#123456' },
            },
          },
        },
      });
    const schemes = ColorSchemeNamesArray.filter(
      (scheme) => scheme !== 'custom',
    );
    const themes = [
      ...schemes.flatMap((scheme) => [
        THEMES[scheme].dark,
        THEMES[scheme].light,
      ]),
      ...[THEMES.standard.dark, THEMES.standard.light].flatMap((base) =>
        [true, false].flatMap((bright) =>
          ['#FDF6C8', '#101820'].flatMap((background) =>
            ['#FFFFFF', '#121825'].map((gray4) =>
              createCustom(base, bright, background, gray4),
            ),
          ),
        ),
      ),
    ];

    expect(themes.length).toBeGreaterThan(30);
    themes.forEach((theme) => {
      const { tokens, colors } = theme;
      const standard = theme.scheme === 'standard';
      const dark = theme.mode === 'dark';
      const label = `${theme.scheme} ${theme.mode}`;

      expect(tokens.voiceMessageIcon, label).toBe(
        !standard
          ? colors.grayScale.gray4
          : dark
            ? theme.default.colors.base.white
            : theme.default.colors.accent.primary,
      );
      expect(tokens.voiceInputIcon, label).toBe(
        standard
          ? '#A4C1FA'
          : isBright(colors.grayScale.gray4)
            ? colors.accent.strongDown
            : colors.accent.primary,
      );
      expect(tokens.voiceWave, label).toBe(
        standard
          ? '#A4C1FA'
          : theme.bright ||
              (theme.scheme === 'custom' &&
                isBright(colors.custom.message.user.background))
            ? colors.accent.strongDown
            : colors.accent.primaryLight,
      );
      expect(tokens.voiceWavePlayed, label).toBe(
        dark ? theme.default.colors.base.white : colors.accent.primaryLight,
      );
      expect(tokens.voiceTextIcon, label).toBe(
        standard
          ? dark
            ? colors.accent.primary
            : colors.accent.primaryLight
          : theme.bright
            ? colors.accent.strongDown
            : colors.accent.primaryLight,
      );
      expect(tokens.voiceTextIconGlyph, label).toBe(
        standard
          ? theme.default.colors.base.white
          : theme.default.colors.base.black,
      );
    });
  });

  test('the icons take their colors from the tokens', () => {
    const { tokens } = THEMES.banana.dark;
    const { container } = customRender(
      <ThemeProvider
        scheme="banana"
        mode="dark"
      >
        {voice({ disableTranscription: false })}
        {voice({ variant: 'input' })}
      </ThemeProvider>,
    );
    const colorOf = (svg: Element | null | undefined) =>
      (svg as SVGElement | null)?.style.getPropertyValue('color');
    const probe = (color: string) => {
      const element = document.createElement('i');
      element.style.color = color;
      return element.style.color;
    };
    const [messageButton, textButton, inputButton] =
      container.querySelectorAll('button');
    const [tile, glyph] = textButton.querySelectorAll('rect, path');

    expect(colorOf(messageButton.querySelector('svg'))).toBe(
      probe(tokens.voiceMessageIcon),
    );
    expect(colorOf(inputButton.querySelector('svg'))).toBe(
      probe(tokens.voiceInputIcon),
    );
    // The input has smaller icons than the button gives.
    expect(messageButton.querySelector('svg')?.getAttribute('width')).toBe(
      '36',
    );
    expect(inputButton.querySelector('svg')?.getAttribute('width')).toBe('22');
    expect(tile.getAttribute('fill')).toBe(tokens.voiceTextIcon);
    expect(glyph.getAttribute('fill')).toBe(tokens.voiceTextIconGlyph);
  });
});
