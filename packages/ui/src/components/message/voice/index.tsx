import React, { memo, useCallback, useId, useRef, useState } from 'react';
import { Button } from '@/ui/components/button';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { PauseButtonIcon } from '@/ui/icons/pause-button';
import { PlayButtonIcon } from '@/ui/icons/play-button';
import { TextHideIcon } from '@/ui/icons/text-hide';
import { TextReadIcon } from '@/ui/icons/text-read';
import { useTheme } from '@/ui/theme';
import { formatSeconds } from '@/ui/utils';
import { useMessage } from '../context';
import { useMediaPlayback } from '../use-media-playback';
import {
  getVoiceDurationClassName,
  getVoiceMainClassName,
  getVoiceTextProps,
  voiceClasses as classes,
} from './class-names';

export type MessageVoiceVariant = 'input' | 'message';

export interface MessageVoiceProps extends React.ComponentProps<'div'> {
  height?: number;
  src: string;
  waveData: number[];
  duration: number;
  isLoading?: boolean;
  checkAlive?: () => Promise<boolean>;
  refreshSrc?: () => void;
  disableTranscription?: boolean;
  variant?: MessageVoiceVariant;
}

const WAVES_WIDTH = 145;

const getProgress = (time: number, duration: number) => {
  if (!Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) {
    return 0;
  }

  return Math.min(Math.max(time / duration, 0), 1);
};

interface MessageVoiceWaveClipProps {
  id: string;
  waveData: number[];
  height: number;
}

// Static wave shape: it does not re-render while the audio plays.
const MessageVoiceWaveClip: React.FC<MessageVoiceWaveClipProps> = memo(
  ({ id, waveData, height }) => (
    <clipPath id={id}>
      {waveData.map((wave, index) => {
        const waveHeight = Math.max((wave / 100) * height, 2);

        return (
          <rect
            key={index}
            x={index * 5}
            y={(height - waveHeight) / 2}
            width="3"
            height={waveHeight}
            rx="1.5"
          />
        );
      })}
    </clipPath>
  ),
);

// What a styled() wrapper may pass on besides the div props: with
// `forwardedAs` it picks the root element as `as`, like it did when
// MessageVoice rendered a styled root. `theme` never reached the DOM.
type StyledComponentProps = { as?: React.ElementType; theme?: unknown };

/**
 * A voice message: the wave, the time and the text of the voice (its
 * children). Styled with an SCSS module; `className`, `style` and the other
 * props go to the root.
 */
export const MessageVoice: React.FC<MessageVoiceProps> = ({
  height = 36,
  src,
  waveData,
  duration,
  tabIndex = 0,
  isLoading: externalLoading = false,
  checkAlive,
  refreshSrc,
  disableTranscription,
  variant = 'message',
  className,
  children,
  ...props
}) => {
  const theme = useTheme();
  const voiceId = useId();
  const { color } = useMessage();

  const wavesRef = useRef<SVGSVGElement>(null);

  const [isTextShowed, setIsTextShowed] = useState(false);
  // Whole seconds: the label shows nothing finer, so timeupdate re-renders
  // the player once per second. Progress goes straight to a CSS variable.
  const [currentTime, setCurrentTimeState] = useState<number | null>(null);
  const currentTimeRef = useRef(currentTime);

  // Skips same-second updates: even a same-value setState right after a
  // render costs one more render.
  const setCurrentTime = useCallback((time: number | null) => {
    if (currentTimeRef.current !== time) {
      currentTimeRef.current = time;
      setCurrentTimeState(time);
    }
  }, []);

  const setProgress = useCallback((progress: number) => {
    wavesRef.current?.style.setProperty('--voice-progress', String(progress));
  }, []);

  const {
    mediaRef: audioRef,
    isPlayed,
    setIsPlayed,
    isLoading,
    setInternalLoading,
    handleStart,
    handlePause,
    handleError,
  } = useMediaPlayback<HTMLAudioElement>({
    src,
    externalLoading,
    waitForData: false,
    exclusive: true,
    checkAlive,
    refreshSrc,
    onReset: () => {
      setCurrentTime(null);
      setProgress(0);
    },
  });

  const handleToggle = useCallback(() => {
    if (!isPlayed) {
      handleStart();
    } else {
      handlePause();
    }
  }, [isPlayed, handleStart, handlePause]);

  const handleTimeUpdate = useCallback(() => {
    const audioEl = audioRef.current;

    if (!audioEl) {
      return;
    }

    setProgress(getProgress(audioEl.currentTime, duration));
    setCurrentTime(Math.floor(audioEl.currentTime));
  }, [audioRef, duration, setProgress, setCurrentTime]);

  const handleWavesClick = useCallback<React.MouseEventHandler>(
    (event) => {
      event.stopPropagation();

      const audioEl = audioRef.current;
      const wavesEl = wavesRef.current;

      if (!audioEl || !wavesEl || externalLoading) {
        return;
      }

      const rect = wavesEl.getBoundingClientRect();
      const { width } = rect;
      const x = event.clientX - rect.left;
      const newTime = (x / width) * duration;

      if (Number.isFinite(newTime)) {
        audioEl.currentTime = newTime;
      }

      if (!isPlayed) {
        handleStart();
      }
    },
    [audioRef, duration, isPlayed, externalLoading, handleStart],
  );

  const handleEnded = useCallback(() => {
    setCurrentTime(null);
    setProgress(0);
    setIsPlayed(false);
  }, [setIsPlayed, setProgress, setCurrentTime]);

  const handleTextToggle = useCallback<React.MouseEventHandler>(
    (event) => {
      event.stopPropagation();

      setIsTextShowed(!isTextShowed);
    },
    [isTextShowed],
  );

  const isInput = variant === 'input';
  const isDefaultColor = color === 'default';
  // In the input the icon of a message with a color of its own keeps the
  // color of the icon itself.
  const inputIconFill = isDefaultColor
    ? theme.tokens.voiceInputIcon
    : undefined;

  const {
    as: Component = 'div',
    ...elementProps
  }: typeof props & StyledComponentProps = props;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      className={className ? `${classes.root} ${className}` : classes.root}
    >
      {/* Its text is shown by the button on the right. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        className={classes.audio}
        src={src}
        onPlay={() => setIsPlayed(true)}
        onPause={() => setIsPlayed(false)}
        onCanPlay={() => setInternalLoading(false)}
        onError={handleError}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      <div
        className={getVoiceMainClassName(isLoading)}
        tabIndex={tabIndex}
      >
        <Button
          variant="text"
          iconSize={36}
          className={classes['toggle-button']}
          disableHoverColor
          onClick={handleToggle}
        >
          <IconProvider
            size={isInput ? 22 : undefined}
            fill={isInput ? inputIconFill : theme.tokens.voiceMessageIcon}
          >
            {isPlayed ? <PauseButtonIcon /> : <PlayButtonIcon />}
          </IconProvider>
        </Button>
        <svg
          ref={wavesRef}
          className={classes.waves}
          width={WAVES_WIDTH}
          height={height}
          viewBox={`0 0 ${WAVES_WIDTH} ${height}`}
          fill="none"
          onClick={handleWavesClick}
        >
          <g clipPath={`url(#${voiceId}_clip)`}>
            <rect
              className={
                isDefaultColor ? classes.wave : classes['wave-colored']
              }
              width={WAVES_WIDTH}
              height={height}
            />
            {currentTime !== null && (
              <rect
                className={classes['wave-played']}
                width={WAVES_WIDTH}
                height={height}
              />
            )}
          </g>
          <defs>
            <MessageVoiceWaveClip
              id={`${voiceId}_clip`}
              waveData={waveData}
              height={height}
            />
          </defs>
        </svg>
        <Typography
          variant="body-s-medium"
          className={getVoiceDurationClassName(variant)}
        >
          {currentTime !== null && formatSeconds(currentTime)}
          {currentTime === null &&
            formatSeconds(Number.isFinite(duration) ? duration : 0)}
        </Typography>
        {!disableTranscription && (
          <Button
            variant="text"
            iconSize={30}
            disableHoverColor
            onClick={handleTextToggle}
          >
            <IconProvider
              fill={theme.tokens.voiceTextIcon}
              stroke={theme.tokens.voiceTextIconGlyph}
            >
              {isTextShowed ? <TextHideIcon /> : <TextReadIcon />}
            </IconProvider>
          </Button>
        )}
      </div>
      {!disableTranscription && isTextShowed && children && (
        <Typography
          variant="body-m-regular"
          {...getVoiceTextProps(color)}
        >
          {children}
        </Typography>
      )}
    </Component>
  );
};
