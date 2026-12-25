import React, { useEffect, useRef } from 'react';
import { css, styled } from 'styled-components';
import {
  MessageColor,
  MessageFile,
  MessageFileInfo,
  MessageFileName,
  MessageFilePreview,
  MessageFiles,
  MessageFileSize,
  MessageFileStyled,
  MessageFileTile,
  MessageMusic,
  MessageMusicProps,
  MessageProvider,
  MessageVariant,
  MessageVideo,
  MessageVideoProps,
  MessageVoice,
  MessageVoiceProps,
} from '@/ui/components/message';
import { AttachFileIcon } from '@/ui/icons';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import cover from '@/ui/components/message/stories/assets/image-1.png';

// Every state of MessageVideo (with its timeline, volume and speed menu),
// MessageMusic, MessageVoice and MessageFile(s), their exported styled
// parts, the overrides of the apps, forced interactive states
// (`data-vr-state`, see scripts/visual/shoot.mjs) and nested themes: the
// visual regression check of their migration to SCSS modules (see
// docs/scss-modules.md). Only the public API is used and the state targets
// are plain DOM selectors, so the same stories run on the styled-components
// build.
//
// The players get no `src`: their media element stays empty (no request, no
// frame, no error), and `Media` plays the events of the state on it.

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  width: 100%;
  box-sizing: border-box;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
`;

const Label = styled.code`
  display: block;
  margin-bottom: 4px;
  color: #888;
  font-size: 11px;
`;

const Case = styled.div<{
  $width?: string;
  $height?: number;
  $frame?: boolean;
}>`
  width: ${({ $width = '420px' }) => $width};
  max-width: 100%;

  /* A visible frame: the black translucent layers show on it. */
  ${({ $frame }) =>
    $frame &&
    css`
      & video {
        background: linear-gradient(135deg, #f7d774, #7fc8f8, #fff) !important;
      }
    `}

  ${({ $height }) =>
    $height &&
    css`
      & > div {
        height: ${$height}px;
      }
    `}
`;

const Bubble = styled.div<{ $background?: string }>`
  display: inline-block;
  max-width: 100%;
  padding: 10px 14px;
  border-radius: 16px;
  box-sizing: border-box;
  background: ${({ $background = '#1C64F2' }) => $background};
`;

// The media elements

const DURATION = 125;

interface MediaState {
  duration?: number;
  currentTime?: number;
  /** End of the buffered range, s. */
  buffered?: number;
  width?: number;
  height?: number;
  error?: boolean;
}

const define = (media: HTMLMediaElement, name: string, value: unknown) =>
  Object.defineProperty(media, name, {
    configurable: true,
    writable: true,
    value,
  });

const setMediaState = (
  media: HTMLMediaElement,
  {
    duration = DURATION,
    currentTime = 0,
    buffered = 0,
    width = 1920,
    height = 1080,
    error = false,
  }: MediaState = {},
) => {
  define(media, 'duration', duration);
  define(media, 'currentTime', currentTime);
  define(media, 'videoWidth', width);
  define(media, 'videoHeight', height);
  define(media, 'error', error ? { code: 4 } : null);
  define(media, 'buffered', {
    length: 1,
    start: () => 0,
    end: () => buffered,
  });
  define(media, 'play', () => Promise.resolve());
  define(media, 'pause', () => {});
};

const emit = (media: HTMLMediaElement, ...events: string[]) =>
  events.forEach((event) => media.dispatchEvent(new Event(event)));

type MediaScript = (
  media: HTMLMediaElement,
  root: HTMLElement,
) => void | (() => void);

interface MediaProps extends React.PropsWithChildren {
  /** Plays the events of a state once the player is mounted. */
  script?: MediaScript;
  label?: React.ReactNode;
  width?: string;
  height?: number;
  /** Fills the empty video with a gradient. */
  frame?: boolean;
  states?: string;
  target?: string;
}

const Media: React.FC<MediaProps> = ({
  script,
  label,
  width,
  height,
  frame = false,
  states,
  target,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const scriptRef = useRef(script);

  useEffect(() => {
    const root = ref.current;
    const media = root?.querySelector<HTMLMediaElement>('video, audio');
    if (!root || !media || !scriptRef.current) {
      return undefined;
    }
    return scriptRef.current(media, root) ?? undefined;
  }, []);

  return (
    <Case
      ref={ref}
      $width={width}
      $height={height}
      $frame={frame}
      {...(states && { 'data-vr-state': states, 'data-vr-target': target })}
    >
      {label && <Label>{label}</Label>}
      <div>{children}</div>
    </Case>
  );
};

// MessageVideo

const ready: MediaScript = (media) => {
  setMediaState(media);
  emit(media, 'loadedmetadata');
};

const pausedAt =
  (state: MediaState = { currentTime: 42, buffered: 80 }): MediaScript =>
  (media) => {
    setMediaState(media, state);
    emit(media, 'loadedmetadata', 'play', 'timeupdate', 'pause');
  };

const paused = pausedAt();

const pointer = (
  target: Element | null | undefined,
  type: string,
  init: PointerEventInit = {},
) =>
  target?.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerType: 'mouse',
      ...init,
    }),
  );

const playerOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[role="group"]');

// Playing hides the controls after a while: the pointer keeps them on
// screen, or leaves the player and hides them at once.
const playingWithControls: MediaScript = (media, root) => {
  setMediaState(media, { currentTime: 42, buffered: 80 });
  emit(media, 'loadedmetadata', 'play', 'timeupdate');
  const timer = window.setInterval(
    () => pointer(playerOf(root), 'pointermove'),
    500,
  );
  return () => window.clearInterval(timer);
};

const playingWithoutControls: MediaScript = (media, root) => {
  setMediaState(media, { currentTime: 42, buffered: 80 });
  emit(media, 'loadedmetadata', 'play', 'timeupdate');
  // React's onPointerLeave comes from `pointerout`.
  pointer(playerOf(root), 'pointerout', { relatedTarget: document.body });
};

const buffering: MediaScript = (media, root) => {
  playingWithoutControls(media, root);
  emit(media, 'waiting');
};

const ended: MediaScript = (media) => {
  setMediaState(media, { currentTime: DURATION, buffered: DURATION });
  emit(media, 'loadedmetadata', 'play', 'timeupdate', 'ended', 'pause');
};

const failed: MediaScript = (media) => {
  setMediaState(media, { error: true });
  emit(media, 'error');
};

const press = (root: HTMLElement, selector: string) =>
  root.querySelector<HTMLElement>(selector)?.click();

const SPEED_BUTTON = '[aria-haspopup="menu"]';
const MUTE_BUTTON = '[aria-label="Выключить звук"]';
const SEEK_INPUT = '[aria-label="Перемотка"]';
const VOLUME_INPUT = '[aria-label="Громкость"]';
const TIMELINE = `div:has(> ${SEEK_INPUT})`;
const VOLUME = `div:has(> div > ${VOLUME_INPUT})`;

const setInputValue = (
  root: HTMLElement,
  selector: string,
  value: number,
): void => {
  const input = root.querySelector<HTMLInputElement>(selector);
  if (!input) {
    return;
  }
  // React tracks the value it set: the native setter goes past it.
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set?.call(input, String(value));
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

const later = (callback: () => void): (() => void) => {
  const timer = window.setTimeout(callback, 50);
  return () => window.clearTimeout(timer);
};

const withSpeedMenu: MediaScript = (media, root) => {
  paused(media, root);
  return later(() => press(root, SPEED_BUTTON));
};

const muted: MediaScript = (media, root) => {
  paused(media, root);
  return later(() => press(root, MUTE_BUTTON));
};

const quiet: MediaScript = (media, root) => {
  paused(media, root);
  return later(() => setInputValue(root, VOLUME_INPUT, 30));
};

const pointAtTimeLine =
  (type: 'pointermove' | 'pointerdown'): MediaScript =>
  (media, root) => {
    paused(media, root);
    return later(() => {
      const timeLine = root.querySelector(TIMELINE);
      if (timeLine) {
        const { left, width } = timeLine.getBoundingClientRect();
        pointer(timeLine, type, { clientX: left + width * 0.7 });
      }
    });
  };

const hovered = pointAtTimeLine('pointermove');
const scrubbed = pointAtTimeLine('pointerdown');

/** Only the player of the story is in fullscreen. */
const inFullscreen =
  (script: MediaScript): MediaScript =>
  (media, root) => {
    const player = playerOf(root);
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => player,
    });
    document.dispatchEvent(new Event('fullscreenchange'));
    const stop = script(media, root);
    return () => {
      stop?.();
      Reflect.deleteProperty(document, 'fullscreenElement');
    };
  };

const download = () => {};

interface VideoCaseProps extends Omit<MediaProps, 'children'> {
  video?: Partial<MessageVideoProps>;
}

const VideoCase: React.FC<VideoCaseProps> = ({
  video,
  frame = true,
  ...props
}) => (
  <Media
    {...props}
    frame={frame}
  >
    <MessageVideo
      src=""
      {...video}
    />
  </Media>
);

export const VideoStatesMatrix: React.FC = () => (
  <Page>
    <Row>
      <VideoCase label="loading" />
      <VideoCase
        label="isLoading, ready"
        script={ready}
        video={{ isLoading: true }}
      />
      <VideoCase
        label="ready"
        script={ready}
      />
      <VideoCase
        label="ready, no duration"
        script={(media) => {
          setMediaState(media, { duration: NaN });
          emit(media, 'loadedmetadata');
        }}
      />
      <VideoCase
        label="paused, download"
        script={paused}
        video={{ downloadVideo: download }}
      />
      <VideoCase
        label="paused, over an hour"
        script={pausedAt({ duration: 4000, currentTime: 1000, buffered: 4000 })}
      />
      <VideoCase
        label="playing, controls"
        script={playingWithControls}
      />
      <VideoCase
        label="playing, no controls"
        script={playingWithoutControls}
      />
      <VideoCase
        label="buffering"
        script={buffering}
      />
      <VideoCase
        label="ended"
        script={ended}
      />
      <VideoCase
        label="error"
        script={failed}
      />
      <VideoCase
        label="error, isLoading"
        script={failed}
        video={{ isLoading: true }}
      />
      <VideoCase
        label="muted"
        script={muted}
      />
      <VideoCase
        label="volume 30, open"
        script={quiet}
        states="hover"
        target={VOLUME}
      />
      <VideoCase
        label="muted, open"
        script={muted}
        states="focus-within"
        target={VOLUME}
      />
    </Row>
  </Page>
);

export const VideoTimeLineMatrix: React.FC = () => (
  <Page>
    <Row>
      <VideoCase
        label="pointer over, no hover"
        script={hovered}
      />
      <VideoCase
        label="hover"
        script={hovered}
        states="hover"
        target={TIMELINE}
      />
      <VideoCase
        label="scrubbing"
        script={scrubbed}
      />
      <VideoCase
        label="focus-within"
        script={paused}
        states="focus-within"
        target={TIMELINE}
      />
      <VideoCase
        label="focus-visible"
        script={paused}
        states="focus-visible focus"
        target={SEEK_INPUT}
      />
      <VideoCase
        label="start"
        script={pausedAt({ currentTime: 0, buffered: 10 })}
        states="hover"
        target={TIMELINE}
      />
      <VideoCase
        label="end"
        script={pausedAt({ currentTime: DURATION, buffered: DURATION })}
        states="hover"
        target={TIMELINE}
      />
      <VideoCase
        label="disabled (no duration)"
        script={pausedAt({ duration: NaN })}
        states="hover"
        target={TIMELINE}
      />
    </Row>
  </Page>
);

const videoStates: {
  label: string;
  script: MediaScript;
  target: string;
  states: string[];
}[] = [
  {
    label: 'player, paused',
    script: paused,
    target: '[role="group"]',
    states: ['focus', 'focus focus-visible'],
  },
  {
    label: 'player, playing',
    script: playingWithoutControls,
    target: '[role="group"]',
    states: ['focus focus-visible'],
  },
  {
    label: 'player, ready',
    script: ready,
    target: '[role="group"]',
    states: ['focus focus-visible'],
  },
  {
    label: 'big play',
    script: ready,
    target: '[aria-label="Воспроизвести"]',
    states: ['hover', 'active', 'hover active', 'focus-visible'],
  },
  {
    label: 'buttons',
    script: paused,
    target: 'button',
    states: ['hover', 'active', 'focus-visible'],
  },
  {
    label: 'buttons, playing',
    script: playingWithoutControls,
    target: 'button',
    states: ['focus-visible'],
  },
  {
    label: 'volume slider',
    script: quiet,
    target: `${VOLUME}, ${VOLUME_INPUT}`,
    states: ['hover', 'hover focus-visible'],
  },
  {
    label: 'replay',
    script: ended,
    target: 'button',
    states: ['hover', 'active', 'focus-visible'],
  },
  {
    label: 'retry',
    script: failed,
    target: 'button',
    states: ['hover', 'active', 'focus-visible'],
  },
];

export const VideoInteractionsMatrix: React.FC = () => (
  <Page>
    <Row>
      {videoStates.map(({ label, script, target, states }) =>
        states.map((state) => (
          <VideoCase
            key={`${label} ${state}`}
            label={`${label}: ${state}`}
            script={script}
            states={state}
            target={target}
            video={{ downloadVideo: download }}
          />
        )),
      )}
    </Row>
  </Page>
);

const speedMenuStates = ['', 'hover', 'focus-visible'];

export const VideoSpeedMenuMatrix: React.FC = () => (
  <Page>
    <Row>
      {speedMenuStates.map((state) => (
        <VideoCase
          key={state}
          label={`speed menu ${state}`}
          script={withSpeedMenu}
          {...(state && {
            states: state,
            target: '[role="menuitemradio"]',
          })}
        />
      ))}
      <VideoCase
        label="low player: the menu scrolls"
        width="260px"
        script={withSpeedMenu}
      />
    </Row>
  </Page>
);

// The client app's box of a video whose proportions are known.
const VideoBox = styled.div<{ $ratio: number }>`
  width: 100%;
  max-width: max(16.25rem, calc(min(60vh, 480px) * ${({ $ratio }) => $ratio}));

  > * {
    min-width: min(16.25rem, 100%);
  }
`;

const portrait: MediaScript = (media) => {
  setMediaState(media, {
    currentTime: 42,
    buffered: 80,
    width: 1080,
    height: 1920,
  });
  emit(media, 'loadedmetadata', 'play', 'timeupdate', 'pause');
};

const portraitReady: MediaScript = (media) => {
  setMediaState(media, { width: 1080, height: 1920 });
  emit(media, 'loadedmetadata');
};

export const VideoSizesMatrix: React.FC = () => (
  <Page>
    <VideoCase
      label="full width, the frame of the player"
      width="100%"
      frame={false}
      script={paused}
    />
    <Row>
      <VideoCase
        label="portrait"
        width="100%"
        script={portrait}
      />
      <VideoCase
        label="portrait, ready"
        width="100%"
        script={portraitReady}
      />
      <VideoCase
        label="narrow"
        width="240px"
        script={paused}
        video={{ downloadVideo: download }}
      />
      <VideoCase
        label="narrow, error"
        width="240px"
        script={failed}
      />
      <Media
        label="the box of client"
        width="100%"
        script={portrait}
      >
        <VideoBox $ratio={1080 / 1920}>
          <MessageVideo src="" />
        </VideoBox>
      </Media>
      <Media
        label="in a bubble"
        width="100%"
        script={paused}
      >
        <Bubble>
          <MessageVideo src="" />
        </Bubble>
      </Media>
    </Row>
  </Page>
);

const FULLSCREEN_HEIGHT = 520;

interface FullscreenCaseProps extends Omit<MediaProps, 'children' | 'script'> {
  script: MediaScript;
}

const FullscreenCase: React.FC<FullscreenCaseProps> = ({
  script,
  ...props
}) => (
  <Page>
    <VideoCase
      width="100%"
      height={FULLSCREEN_HEIGHT}
      script={inFullscreen(script)}
      video={{ downloadVideo: download }}
      {...props}
    />
  </Page>
);

export const VideoFullscreenMatrix: React.FC = () => (
  <FullscreenCase
    label="fullscreen, volume open"
    script={quiet}
    states="hover"
    target={`${VOLUME}, ${TIMELINE}`}
  />
);

export const VideoFullscreenStatesMatrix: React.FC = () => (
  <FullscreenCase
    label="fullscreen, buttons"
    script={scrubbed}
    states="hover focus-visible"
    target="button"
  />
);

export const VideoFullscreenMenuMatrix: React.FC = () => (
  <FullscreenCase
    label="fullscreen, speed menu"
    script={withSpeedMenu}
  />
);

export const VideoFullscreenEndedMatrix: React.FC = () => (
  <FullscreenCase
    label="fullscreen, ended"
    script={ended}
  />
);

// MessageMusic

interface MusicCaseProps extends Omit<MediaProps, 'children'> {
  variant?: MessageVariant;
  music?: Partial<MessageMusicProps>;
}

const MusicCase: React.FC<MusicCaseProps> = ({
  variant = 'user',
  music,
  width = '760px',
  ...props
}) => (
  <Media
    {...props}
    width={width}
  >
    <MessageProvider
      variant={variant}
      color="default"
      typing={false}
    >
      <MessageMusic
        src=""
        title="Track name"
        {...music}
      />
    </MessageProvider>
  </Media>
);

const variants: MessageVariant[] = ['user', 'assistant'];

const musicReady: MediaScript = (media) => {
  setMediaState(media);
  emit(media, 'loadedmetadata');
};

const musicAt =
  (currentTime: number, ...events: string[]): MediaScript =>
  (media) => {
    setMediaState(media, { currentTime });
    emit(media, 'loadedmetadata', ...events, 'timeupdate');
  };

const musicPlaying = musicAt(42, 'play');

// A broken src: the player leaves the skeleton with a disabled slider.
const musicFailed: MediaScript = (media) => {
  setMediaState(media, { error: true, duration: NaN });
  emit(media, 'error');
};

const longTitle = 'A very long name of the track that takes several lines '
  .repeat(3)
  .trim();

const coverOf = (hasCover: boolean) => (hasCover ? { coverSrc: cover } : {});

export const MusicMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) =>
      [true, false].map((hasCover) => {
        const label = `${variant}${hasCover ? ', cover' : ''}`;
        const music = coverOf(hasCover);

        return (
          <Row key={label}>
            <MusicCase
              label={`${label}: loading`}
              variant={variant}
              music={music}
            />
            <MusicCase
              label={`${label}: ready`}
              variant={variant}
              music={music}
              script={musicReady}
            />
            <MusicCase
              label={`${label}: playing`}
              variant={variant}
              music={{ ...music, title: longTitle }}
              script={musicPlaying}
            />
            <MusicCase
              label={`${label}: no title, the end`}
              variant={variant}
              music={{ ...music, title: undefined }}
              script={musicAt(DURATION)}
            />
            <MusicCase
              label={`${label}: isLoading`}
              variant={variant}
              music={{ ...music, isLoading: true }}
              script={musicAt(42)}
            />
            <MusicCase
              label={`${label}: error`}
              variant={variant}
              music={music}
              script={musicFailed}
            />
          </Row>
        );
      }),
    )}
  </Page>
);

const musicStates: { target: string; states: string[] }[] = [
  {
    target: 'button',
    states: ['hover', 'active', 'hover active', 'focus-visible'],
  },
  {
    target: '.rc-slider-handle',
    states: ['hover', 'active', 'focus', 'focus focus-visible'],
  },
];

const WideMusic = styled(MessageMusic)`
  max-width: 100%;
  border-radius: 0;
  background: #223;
`;

export const MusicInteractionsMatrix: React.FC = () => (
  <Page>
    <Row>
      {musicStates.map(({ target, states }) =>
        states.map((state) => (
          <MusicCase
            key={`${target} ${state}`}
            label={`${target}: ${state}`}
            width="340px"
            script={musicPlaying}
            states={state}
            target={target}
          />
        )),
      )}
      <MusicCase
        label="disabled button: hover active"
        width="340px"
        script={musicAt(42)}
        music={{ isLoading: true }}
        states="hover active"
        target="button"
      />
      <MusicCase
        label="disabled handle: hover"
        width="340px"
        script={musicFailed}
        states="hover"
        target=".rc-slider-handle"
      />
      <Media
        label="styled(), className, style"
        width="560px"
        script={musicPlaying}
      >
        <WideMusic
          src=""
          title="Track name"
          coverSrc={cover}
          style={{ opacity: 0.8 }}
        />
      </Media>
      <Media
        label="in a bubble"
        width="100%"
        script={musicPlaying}
      >
        <Bubble>
          <MessageMusic
            src=""
            title="Track name"
          />
        </Bubble>
      </Media>
    </Row>
  </Page>
);

// MessageVoice

const waveData = [
  89.41, 91.74, 53.74, 42.63, 15.19, 4.97, 2.1, 83.02, 89.86, 53.54, 42.58,
  15.21, 8.74, 2.17, 83.48, 80.1, 87.77, 53.81, 29.96, 15.04, 3.37, 2.15, 84.77,
  87.62, 54.25, 40.74, 15.21, 8.87, 2.11, 2.15,
];

const VOICE_DURATION = 6;

const voiceReady: MediaScript = (media) => {
  setMediaState(media, { duration: VOICE_DURATION });
  emit(media, 'canplay');
};

const voicePlaying: MediaScript = (media, root) => {
  setMediaState(media, { duration: VOICE_DURATION, currentTime: 2.4 });
  emit(media, 'canplay', 'play');
  // The played part appears with the first second, the progress moves it.
  emit(media, 'timeupdate');
  return later(() => {
    if (root.isConnected) {
      emit(media, 'timeupdate');
    }
  });
};

const withVoiceText =
  (script: MediaScript): MediaScript =>
  (media, root) => {
    const stop = script(media, root);
    const buttons = root.querySelectorAll('button');
    buttons[buttons.length - 1]?.click();
    return stop;
  };

const messageColors: { color: MessageColor; background: string }[] = [
  { color: 'default', background: '#1C64F2' },
  { color: 'green', background: '#16A34A' },
  { color: 'purple', background: '#7E3AF2' },
  { color: '#E91E63', background: '#E91E63' },
];

const voiceText = 'Beep, Beep, Beep, Beep, Beep, Beep, Beep, Beep, Beep, Beep';

interface VoiceCaseProps extends Omit<MediaProps, 'children'> {
  color?: MessageColor;
  background?: string;
  voice?: Partial<MessageVoiceProps>;
}

const VoiceCase: React.FC<VoiceCaseProps> = ({
  color = 'default',
  background,
  voice,
  width = '290px',
  ...props
}) => (
  <Media
    {...props}
    width={width}
  >
    <MessageProvider
      variant="user"
      color={color}
      typing={false}
    >
      <Bubble $background={background}>
        <MessageVoice
          src=""
          waveData={waveData}
          duration={VOICE_DURATION}
          {...voice}
        >
          {voiceText}
        </MessageVoice>
      </Bubble>
    </MessageProvider>
  </Media>
);

export const VoiceMatrix: React.FC = () => (
  <Page>
    {messageColors.map(({ color, background }) => (
      <Row key={color}>
        <VoiceCase
          label={`${color}: loading`}
          color={color}
          background={background}
        />
        <VoiceCase
          label={`${color}: ready`}
          color={color}
          background={background}
          script={voiceReady}
        />
        <VoiceCase
          label={`${color}: playing, text`}
          color={color}
          background={background}
          script={withVoiceText(voicePlaying)}
        />
        <VoiceCase
          label={`${color}: input`}
          color={color}
          background="transparent"
          script={voiceReady}
          voice={{ variant: 'input', height: 18, disableTranscription: true }}
        />
        <VoiceCase
          label={`${color}: input, playing`}
          color={color}
          background="transparent"
          script={voicePlaying}
          voice={{ variant: 'input', height: 18, disableTranscription: true }}
        />
      </Row>
    ))}
    <Row>
      <VoiceCase
        label="input, height 20 (the queue of client)"
        background="transparent"
        script={voiceReady}
        voice={{ variant: 'input', height: 20, disableTranscription: true }}
      />
      <VoiceCase
        label="isLoading"
        script={voiceReady}
        voice={{ isLoading: true }}
      />
      <VoiceCase
        label="unknown duration"
        script={voiceReady}
        voice={{ duration: Infinity }}
      />
      {['hover', 'active', 'focus-visible'].map((state) => (
        <VoiceCase
          key={state}
          label={`buttons: ${state}`}
          script={voiceReady}
          states={state}
          target="button"
        />
      ))}
      <VoiceCase
        label="player: focus-visible"
        script={voiceReady}
        states="focus focus-visible"
        target="[tabindex='0']"
      />
      <VoiceCase
        label="className, style"
        script={voiceReady}
        voice={{ className: 'custom', style: { gap: 0, opacity: 0.5 } }}
      />
    </Row>
  </Page>
);

const selectText: MediaScript = (media, root) => {
  withVoiceText(voiceReady)(media, root);
  return later(() => {
    const text = Array.from(root.querySelectorAll('span')).find(
      (element) => element.textContent === voiceText,
    );
    if (text) {
      window.getSelection()?.selectAllChildren(text);
    }
  });
};

interface VoiceSelectionMatrixProps {
  color: MessageColor;
}

/** A selected text: one selection per page, so one color per story. */
export const VoiceSelectionMatrix: React.FC<VoiceSelectionMatrixProps> = ({
  color,
}) => (
  <Page>
    <VoiceCase
      label={color}
      color={color}
      background={
        messageColors.find((messageColor) => messageColor.color === color)
          ?.background
      }
      script={selectText}
    />
  </Page>
);

// MessageFile

const fileNames = [
  'dogovor_arendy.pdf',
  'Report.DOCX',
  'table.xlsx',
  'slides.pptx',
  'archive.torrent',
  'README',
  'bothubfile_bothubfile_bothubfile_bothubfile_bothubfile_archive.docx',
];

const fileStates = [
  'hover',
  'focus-visible',
  'hover focus-visible',
  'active',
  'visited',
];

const CompactFile = styled(MessageFile)`
  max-width: 180px;
  border-radius: 4px;
`;

const Attachments = styled.div<{ $align: string }>`
  display: flex;
  flex-direction: column;
  align-items: ${({ $align }) => $align};
  gap: 6px;
  max-width: 100%;

  ${MessageFiles} {
    padding: 4px;
    outline: 1px dashed #555;
  }

  ${MessageFileStyled}:last-child ${MessageFileName} {
    color: #e91e63;
  }
`;

const files = fileNames.map((name) => (
  <MessageFile
    key={name}
    name={name}
    size="367 KB"
    href="#"
  />
));

export const FilesMatrix: React.FC = () => (
  <Page>
    <Row>
      {files}
      <MessageFile
        name="reference.png"
        size="1024 × 1024"
        preview={cover}
        href="#"
      />
      <MessageFile
        name="no-link.pdf"
        size="1 KB"
      />
      <MessageFile
        name="icon.svg"
        size="1 KB"
        icon={<AttachFileIcon size={24} />}
        href="#"
      />
      <MessageFile
        name={<b>A node as the name</b>}
        size={<i>and the size</i>}
        href="#"
      />
    </Row>
    <Row>
      {fileStates.map((state) => (
        <MessageFile
          key={state}
          data-vr-state={state}
          name={`${state}.pdf`}
          size="1 KB"
          href="#"
        />
      ))}
      {fileStates.map((state) => (
        <MessageFile
          key={state}
          data-vr-state={state}
          name={`${state}.png`}
          size="1 KB"
          preview={cover}
          href="#"
        />
      ))}
    </Row>
    <Row>
      <CompactFile
        name="A styled() file with a long name.pdf"
        size="1 KB"
        href="#"
      />
      <CompactFile
        forwardedAs="button"
        name="A button.pdf"
        size="1 KB"
      />
      <MessageFile
        className="custom"
        style={{ opacity: 0.5 }}
        name="style.pdf"
        size="1 KB"
        href="#"
      />
    </Row>
    <Row>
      {['flex-start', 'flex-end', 'center'].map((align) => (
        <Case
          key={align}
          $width="280px"
        >
          <Attachments $align={align}>
            <MessageFiles>
              {files.slice(0, 2)}
              {files.slice(-1)}
            </MessageFiles>
          </Attachments>
        </Case>
      ))}
    </Row>
    <Row>
      <MessageFileStyled href="#">
        <MessageFileTile $tint="#00BCD4">RAW</MessageFileTile>
        <MessageFileInfo>
          <MessageFileName>The parts</MessageFileName>
          <MessageFileSize>own tint</MessageFileSize>
        </MessageFileInfo>
      </MessageFileStyled>
      <MessageFileStyled
        href="#"
        $withPreview
      >
        <MessageFilePreview
          src={cover}
          alt=""
        />
        <MessageFileInfo>
          <MessageFileName $variant="user">The parts</MessageFileName>
          <MessageFileSize
            $variant="user"
            $color="green"
          >
            with a preview
          </MessageFileSize>
        </MessageFileInfo>
      </MessageFileStyled>
      <MessageFileTile
        $tint="#FF8A8A"
        style={{ width: 60 }}
      >
        PDF
      </MessageFileTile>
    </Row>
  </Page>
);

// Themes: the colors of the players also depend on the scheme and on whether
// its accent or the user's bubble is bright.

const ThemedContent: React.FC = () => (
  <>
    <Row>
      <VoiceCase
        label="voice"
        background="transparent"
        script={withVoiceText(voicePlaying)}
      />
      <VoiceCase
        label="voice, green"
        color="green"
        background="transparent"
        script={voiceReady}
      />
      <VoiceCase
        label="voice, input"
        background="transparent"
        script={voicePlaying}
        voice={{ variant: 'input', height: 18, disableTranscription: true }}
      />
      {variants.map((variant) => (
        <MusicCase
          key={variant}
          label={`music, ${variant}`}
          width="320px"
          variant={variant}
          script={musicPlaying}
        />
      ))}
      <MusicCase
        label="music, loading"
        width="320px"
      />
    </Row>
    <Row>
      <VideoCase
        label="video"
        width="320px"
        script={hovered}
        states="hover"
        target={TIMELINE}
      />
      <VideoCase
        label="video, ready"
        width="320px"
        script={ready}
      />
      <VideoCase
        label="video, error"
        width="320px"
        script={failed}
      />
      <MessageFiles>{files.slice(0, 2)}</MessageFiles>
    </Row>
  </>
);

const Surface: React.FC<React.PropsWithChildren> = ({ children }) => {
  const theme = useTheme();

  return (
    <div style={{ background: theme.colors.base.black, padding: 12 }}>
      {children}
    </div>
  );
};

export const SchemesMatrix: React.FC = () => {
  const { mode } = useTheme();

  return (
    <Page>
      {(['banana', 'iris'] as const).map((scheme) => (
        <ThemeProvider
          key={scheme}
          scheme={scheme}
          mode={mode}
        >
          <Surface>
            <ThemedContent />
          </Surface>
        </ThemeProvider>
      ))}
      <ThemeProvider mode={mode === 'dark' ? 'light' : 'dark'}>
        <Surface>
          <ThemedContent />
        </Surface>
      </ThemeProvider>
    </Page>
  );
};

const createCustomTheme = (
  theme: Theme,
  accent: string,
  bubble: string,
  bright: boolean,
): Theme => ({
  ...theme,
  scheme: 'custom',
  bright,
  colors: {
    ...theme.colors,
    accent: {
      ...theme.colors.accent,
      primary: accent,
      primaryLight: accent,
      strongDown: '#5B3300',
    },
    custom: {
      ...theme.colors.custom,
      message: {
        ...theme.colors.custom.message,
        user: { background: bubble, text: '#123456' },
      },
    },
  },
});

export const CustomThemesMatrix: React.FC = () => {
  const theme = useTheme();

  return (
    <Page>
      {[
        createCustomTheme(theme, '#0F9D58', '#101820', false),
        createCustomTheme(theme, '#0F9D58', '#FDF6C8', false),
        createCustomTheme(theme, '#FFE94A', '#FDF6C8', true),
      ].map((customTheme, index) => (
        <ThemeProvider
          key={index}
          scheme="custom"
          customTheme={customTheme}
        >
          <Surface>
            <ThemedContent />
          </Surface>
        </ThemeProvider>
      ))}
    </Page>
  );
};
