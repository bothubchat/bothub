import React, { useCallback, useEffect, useRef, useState } from 'react';
import Slider from 'rc-slider';
import { Button } from '@/ui/components/button';
import { IconProvider } from '@/ui/components/icon';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { useTheme } from '@/ui/theme';
import { formatSeconds } from '@/ui/utils';
import { MusicNoteIcon } from '@/ui/icons/music-note';
import { PlayButtonIcon } from '@/ui/icons/play-button';
import { PauseButtonIcon } from '@/ui/icons/pause-button';
import { useMessage } from '../context';
import { useMediaPlayback } from '../use-media-playback';
import {
  getMusicClassName,
  getMusicSkeletonClassName,
  getMusicSliderClassName,
  getMusicTextClassNames,
  musicClasses as classes,
} from './class-names';

export interface MessageMusicProps extends React.ComponentProps<'div'> {
  src: string;
  coverSrc?: string;
  isLoading?: boolean;
  title?: string;
  checkAlive?: () => Promise<boolean>;
  refreshSrc?: () => void;
}

// What a styled() wrapper may pass on besides the div props: with
// `forwardedAs` it picks the root element as `as`, like it did when
// MessageMusic rendered a styled root. `theme` never reached the DOM.
type StyledComponentProps = { as?: React.ElementType; theme?: unknown };

/**
 * A music player: the cover, the title, the time and a slider. Styled with
 * an SCSS module; `className`, `style` and the other props go to the root.
 */
export const MessageMusic: React.FC<MessageMusicProps> = ({
  src,
  coverSrc,
  isLoading: externalLoading = false,
  title,
  checkAlive,
  refreshSrc,
  className,
  ...props
}) => {
  const theme = useTheme();
  const { variant } = useMessage();

  const isSeekingRef = useRef(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [coverError, setCoverError] = useState(false);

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
    exclusive: true,
    checkAlive,
    refreshSrc,
    onReset: () => {
      setCurrentTime(0);
      setDuration(0);
      setCoverError(false);
    },
  });

  const hasCover = Boolean(coverSrc) && !coverError;
  const showSkeleton = isLoading && duration <= 0;

  useEffect(() => {
    setCoverError(false);
  }, [coverSrc]);

  const handleToggle = useCallback(() => {
    if (!audioRef.current || isLoading) return;

    if (!isPlayed) {
      handleStart();
    } else {
      handlePause();
    }
  }, [isPlayed, isLoading, handleStart, handlePause, audioRef]);

  const seekTo = useCallback(
    (time: number) => {
      const audioEl = audioRef.current;
      if (!audioEl || isLoading) return;

      const nextTime = Math.min(
        Math.max(time, 0),
        duration || audioEl.duration,
      );
      audioEl.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [duration, isLoading, audioRef],
  );

  const handleSliderChange = useCallback(
    (value: number | number[]) => {
      const next = typeof value === 'number' ? value : value[0];
      isSeekingRef.current = true;
      setCurrentTime(next);

      if (audioRef.current) {
        audioRef.current.currentTime = next;
      }
    },
    [audioRef],
  );

  const handleSliderChangeComplete = useCallback(
    (value: number | number[]) => {
      const next = typeof value === 'number' ? value : value[0];
      seekTo(next);
      isSeekingRef.current = false;
    },
    [seekTo],
  );

  const handleTimeUpdate = useCallback(() => {
    if (isSeekingRef.current || !audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
  }, [audioRef]);

  const handleLoadedMetadata = useCallback(() => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration || 0);
    setInternalLoading(false);
  }, [audioRef, setInternalLoading]);

  const handleEnded = useCallback(() => {
    setCurrentTime(0);
    setIsPlayed(false);
  }, [setIsPlayed]);

  const iconFill =
    variant === 'assistant'
      ? theme.colors.base.white
      : theme.tokens.userMessageText;

  const playLabel = isPlayed ? 'Pause' : 'Play';
  const timeLabel = `${formatSeconds(currentTime)} / ${formatSeconds(duration)}`;
  const sliderMax = duration > 0 ? duration : 1;
  const sliderDisabled = isLoading || duration <= 0;

  const rootClassName = getMusicClassName(hasCover);
  const textClassNames = getMusicTextClassNames(variant);
  const {
    as: Component = 'div',
    ...elementProps
  }: typeof props & StyledComponentProps = props;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      className={className ? `${rootClassName} ${className}` : rootClassName}
      role="group"
      aria-label={title ? `Music: ${title}` : 'Music player'}
    >
      {/* A generated song has no captions. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        className={classes.audio}
        src={src}
        preload="metadata"
        onPlay={() => setIsPlayed(true)}
        onPause={() => setIsPlayed(false)}
        onLoadedMetadata={handleLoadedMetadata}
        onCanPlayThrough={() => setInternalLoading(false)}
        onError={handleError}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      {showSkeleton ? (
        <Skeleton
          variant="rounded"
          className={getMusicSkeletonClassName(Boolean(coverSrc))}
        />
      ) : (
        <>
          {hasCover ? (
            <div className={classes.cover}>
              <img
                className={classes['cover-image']}
                src={coverSrc}
                alt={title || 'Track cover'}
                onError={() => setCoverError(true)}
              />
            </div>
          ) : (
            <div
              className={classes['icon-badge']}
              aria-hidden
            >
              <IconProvider
                size={48}
                fill={theme.colors.grayScale.gray1}
              >
                <MusicNoteIcon />
              </IconProvider>
            </div>
          )}
          <div className={classes.content}>
            {title && (
              <div className={classes.meta}>
                <Typography
                  variant="body-m-medium"
                  className={textClassNames.title}
                  title={title}
                >
                  {title}
                </Typography>
              </div>
            )}
            <div className={classes['player-row']}>
              <Button
                variant="secondary"
                className={classes['control-button']}
                disableHoverColor
                disabled={isLoading}
                aria-label={playLabel}
                aria-pressed={isPlayed}
                onClick={handleToggle}
              >
                <IconProvider
                  size={24}
                  fill={iconFill}
                >
                  {isPlayed ? <PauseButtonIcon /> : <PlayButtonIcon />}
                </IconProvider>
              </Button>

              <Typography
                variant="body-s-medium"
                className={textClassNames.time}
                aria-live="off"
              >
                {timeLabel}
              </Typography>
            </div>
            <div className={classes['slider-wrap']}>
              <Slider
                className={getMusicSliderClassName(sliderDisabled)}
                min={0}
                max={sliderMax}
                step={0.1}
                value={Math.min(currentTime, sliderMax)}
                disabled={sliderDisabled}
                ariaLabelForHandle={playLabel}
                onChange={handleSliderChange}
                onChangeComplete={handleSliderChangeComplete}
              />
            </div>
          </div>
        </>
      )}
    </Component>
  );
};
