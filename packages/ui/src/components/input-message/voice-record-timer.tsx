import React, { memo, useEffect, useState } from 'react';
import { Typography } from '@/ui/components/typography';
import { formatSeconds } from '@/ui/utils';
import { inputMessageClasses as classes } from './class-names';

export interface InputMessageVoiceRecordTimerProps {
  paused: boolean;
  /** Секунды записи без пауз */
  getRecordingTime: () => number;
}

/**
 * Таймер записи отдельным компонентом: раз в секунду перерисовывается только
 * он, а не весь InputMessage
 */
export const InputMessageVoiceRecordTimer: React.FC<InputMessageVoiceRecordTimerProps> =
  memo(({ paused, getRecordingTime }) => {
    const [seconds, setSeconds] = useState(() =>
      Math.floor(getRecordingTime()),
    );

    useEffect(() => {
      const updateSeconds = () => {
        setSeconds(Math.floor(getRecordingTime()));
      };

      updateSeconds();

      if (paused) return;

      const timer = window.setInterval(updateSeconds, 100);

      return () => {
        window.clearInterval(timer);
      };
    }, [paused, getRecordingTime]);

    return (
      <div className={classes['voice-record']}>
        <span className={classes['voice-record-dot']} />
        <Typography
          variant="body-s-medium"
          className={classes['voice-record-time']}
        >
          {formatSeconds(seconds)}
        </Typography>
      </div>
    );
  });
