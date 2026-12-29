import React, { memo, useCallback, useRef } from 'react';
import { Button } from '@/ui/components/button';
import { CheckSmallIcon } from '@/ui/icons';
import { ArrowUpLineIcon } from '@/ui/icons/arrow-up-line';
import { LoaderCircularIcon } from '@/ui/icons/loader-circular';
import { MicLineIcon } from '@/ui/icons/mic-line';
import { PaperclipLineIcon } from '@/ui/icons/paperclip-line';
import { PauseIcon } from '@/ui/icons/pause';
import { PlayIcon } from '@/ui/icons/play';
import { StopSquareIcon } from '@/ui/icons/stop-square';
import {
  getInputMessageUploadButtonClassName,
  getInputMessageVoiceButtonClassName,
  inputMessageClasses as classes,
  inputMessageSendButtonClassName,
} from './class-names';

// One element each: the memoized Button doesn't render again with its parent.
const pauseIcon = <PauseIcon />;
const playIcon = <PlayIcon />;

export interface InputMessageUploadControlProps {
  filesCount: number;
  uploadFileLimit: number;
  disabled: boolean;
  uploadFileAccept?: string;
  attachAriaLabel?: string;
  onFileInputChange: React.ChangeEventHandler<HTMLInputElement>;
}

/** Кнопка прикрепления: не перерисовывается при вводе текста */
export const InputMessageUploadControl: React.FC<InputMessageUploadControlProps> =
  memo(
    ({
      filesCount,
      uploadFileLimit,
      disabled,
      uploadFileAccept,
      attachAriaLabel,
      onFileInputChange,
    }) => {
      const fileInputRef = useRef<HTMLInputElement | null>(null);
      const isDisabled = filesCount >= uploadFileLimit || disabled;

      const handleOpenFiles = useCallback<
        React.MouseEventHandler<HTMLButtonElement>
      >((e) => {
        e.stopPropagation();
        fileInputRef.current?.click();
      }, []);

      return (
        <div className={classes.upload}>
          <button
            type="button"
            className={getInputMessageUploadButtonClassName(isDisabled)}
            aria-label={attachAriaLabel}
            onClick={handleOpenFiles}
          >
            <PaperclipLineIcon size={18} />
          </button>
          <input
            className={classes['upload-input']}
            ref={fileInputRef}
            key={filesCount}
            type="file"
            accept={uploadFileAccept}
            multiple
            disabled={isDisabled}
            onChange={onFileInputChange}
          />
        </div>
      );
    },
  );

export interface InputMessageSendControlsProps {
  voice: boolean;
  hiddenSend: boolean;
  disabled: boolean;
  sendDisabled: boolean;
  /** Сообщение отправляется: лоадер в кнопке отправки */
  sendLoading?: boolean;
  isEditing: boolean;
  isVoiceRecording: boolean;
  isVoicePaused: boolean;
  sendAddon?: React.ReactNode;
  /** Идёт генерация: вместо отправки кнопка остановки */
  onStop?: () => unknown;
  stopAriaLabel?: string;
  sendAriaLabel?: string;
  saveAriaLabel?: string;
  voiceAriaLabel?: string;
  stopVoiceAriaLabel?: string;
  pauseVoiceAriaLabel?: string;
  resumeVoiceAriaLabel?: string;
  onSend: React.MouseEventHandler<HTMLButtonElement>;
  onVoiceRecordStart: React.MouseEventHandler<HTMLButtonElement>;
  onVoiceRecordEnd: React.MouseEventHandler<HTMLButtonElement>;
  onVoicePause: React.MouseEventHandler<HTMLButtonElement>;
  onVoiceResume: React.MouseEventHandler<HTMLButtonElement>;
}

/** Кнопки записи и отправки: не перерисовываются при вводе текста */
export const InputMessageSendControls: React.FC<InputMessageSendControlsProps> =
  memo(
    ({
      voice,
      hiddenSend,
      disabled,
      sendDisabled,
      sendLoading = false,
      isEditing,
      isVoiceRecording,
      isVoicePaused,
      sendAddon,
      onStop,
      stopAriaLabel,
      sendAriaLabel,
      saveAriaLabel,
      voiceAriaLabel,
      stopVoiceAriaLabel,
      pauseVoiceAriaLabel,
      resumeVoiceAriaLabel,
      onSend,
      onVoiceRecordStart,
      onVoiceRecordEnd,
      onVoicePause,
      onVoiceResume,
    }) => {
      const handleStop = useCallback(
        (event: React.MouseEvent<HTMLButtonElement>) => {
          event.stopPropagation();
          onStop?.();
        },
        [onStop],
      );

      return (
        <>
          {isVoiceRecording &&
            (isVoicePaused ? (
              // Keys: pause and resume are two buttons, not one that changes
              <Button
                key="resume"
                variant="text"
                className={classes['voice-pause-button']}
                aria-label={resumeVoiceAriaLabel}
                onClick={onVoiceResume}
              >
                {playIcon}
              </Button>
            ) : (
              <Button
                key="pause"
                variant="text"
                className={classes['voice-pause-button']}
                aria-label={pauseVoiceAriaLabel}
                onClick={onVoicePause}
              >
                {pauseIcon}
              </Button>
            ))}
          {voice && (
            <button
              type="button"
              className={getInputMessageVoiceButtonClassName(isVoiceRecording)}
              disabled={disabled || sendDisabled}
              aria-label={
                isVoiceRecording ? stopVoiceAriaLabel : voiceAriaLabel
              }
              aria-pressed={isVoiceRecording}
              onClick={
                !isVoiceRecording ? onVoiceRecordStart : onVoiceRecordEnd
              }
              data-test="submit-message"
            >
              <MicLineIcon size={18} />
            </button>
          )}
          {!hiddenSend && !isVoiceRecording && sendAddon}
          {!hiddenSend && !isVoiceRecording && onStop && (
            <button
              type="button"
              className={inputMessageSendButtonClassName}
              aria-label={stopAriaLabel}
              onClick={handleStop}
              data-test="stop-generation"
            >
              <StopSquareIcon size={18} />
            </button>
          )}
          {!hiddenSend && !isVoiceRecording && !onStop && (
            <button
              type="button"
              className={inputMessageSendButtonClassName}
              disabled={disabled || sendDisabled || isVoiceRecording}
              aria-busy={sendLoading || undefined}
              aria-label={
                isEditing ? (saveAriaLabel ?? sendAriaLabel) : sendAriaLabel
              }
              onClick={onSend}
              data-test="submit-message"
            >
              {sendLoading ? (
                <LoaderCircularIcon fill="currentColor" />
              ) : isEditing ? (
                <CheckSmallIcon fill="currentColor" />
              ) : (
                <ArrowUpLineIcon size={18} />
              )}
            </button>
          )}
        </>
      );
    },
  );
