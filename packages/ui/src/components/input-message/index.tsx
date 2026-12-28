import React, { useState, useCallback } from 'react';
import {
  getInputMessageClassName,
  getInputMessageTextAreaClassName,
  inputMessageClasses as classes,
  inputMessageEditFilesClassName,
} from './class-names';
import {
  EditingProps,
  IConfigureOption,
  IInputMessageFile,
  IInputMessageVoiceFile,
  InputMessageErrorEvent,
} from './types';
import { useChatWidthStyle } from '@/ui/theme/chat-width';
import { useControllableState, useEventCallback } from '@/ui/utils';
import { useVoice } from './use-voice';
import { useFiles } from './use-files';
import {
  TEXTAREA_MIN_HEIGHT,
  useInput,
  type MessageSubmitKey,
} from './use-input';
import { isTouchDevice } from './utils';
import { InputMessageFiles } from './input-files';
import { InputMessageVoiceRecordTimer } from './voice-record-timer';
import { InputMessageVoiceFileList } from './voice-files';
import { InputMessageWarning } from './warning';
import {
  InputMessageSendControls,
  InputMessageUploadControl,
} from './controls';
import { IconProvider } from '../icon';
import { Typography } from '../typography';
import { CloseIcon, EditIcon } from '@/ui/icons';

export type InputMessageChangeEventHandler = (message: string) => unknown;

export type InputMessageFilesChangeEventHandler = (
  files: IInputMessageFile[],
) => unknown;

export type InputMessageVoiceFilesChangeEventHandler = (
  files: IInputMessageVoiceFile[],
) => unknown;

export type InputMessageSendEventHandler = (
  message: string,
  files: IInputMessageFile[],
) => unknown;

export type InputMessageVoiceEventHandler = (blob: Blob) => unknown;

// Кнопки в шапке поля работают сами по себе: фокус в поле от них не прыгает
const stopPropagation = (event: React.MouseEvent) => event.stopPropagation();

export type { MessageSubmitKey };

export interface InputMessageProps
  extends Omit<React.ComponentProps<'textarea'>, 'value' | 'onChange'> {
  className?: string;
  placeholder?: string;
  editingProps?: EditingProps;
  message?: string;
  hiddenSend?: boolean;
  files?: IInputMessageFile[];
  /** Записанные голосовые. С пропом ими управляет родитель, как message и files */
  voiceFiles?: IInputMessageVoiceFile[];
  hideUploadFile?: boolean;
  uploadFileLimit?: number;
  uploadFileDisabled?: boolean;
  uploadFileAccept?: string;
  uploadFileText?: string;
  imageRequiredText?: string;
  sendWarning?: React.ReactNode;
  sendAddon?: React.ReactNode;
  /**
   * Над полем ввода: кадры видео, референсы и другое, что уйдёт вместе
   * с сообщением. Клики в нём не переводят фокус в поле
   */
  header?: React.ReactNode;
  /** Идёт генерация: кнопка отправки сменяется кнопкой остановки */
  onStop?: () => unknown;
  stopAriaLabel?: string;
  sendDisabled?: boolean;
  /**
   * Почему отправка недоступна. Показывается после попытки отправить
   * с клавиатуры при sendDisabled или sendLoading и скрывается, когда отправка
   * снова доступна. Постоянная подсказка — sendWarning
   */
  sendDisabledReason?: React.ReactNode;
  /** Сообщение отправляется: лоадер в кнопке, поле остаётся доступным для ввода */
  sendLoading?: boolean;
  textAreaDisabled?: boolean;
  messageSubmitKey?: MessageSubmitKey;
  concatenateText?: React.ReactNode;
  concatenateVideo?: React.ReactNode;
  autoFocus?: boolean;
  voice?: boolean;
  onChange?: InputMessageChangeEventHandler;
  onFilesChange?: InputMessageFilesChangeEventHandler;
  onVoiceFilesChange?: InputMessageVoiceFilesChangeEventHandler;
  onTextAreaChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  onSend?: InputMessageSendEventHandler;
  handleImageClick?: (payload: IInputMessageFile) => IInputMessageFile;
  emitError?(event: InputMessageErrorEvent): void;
  configureOptions?: IConfigureOption[];
  actions?: React.ReactNode;
  attachAriaLabel?: string;
  sendAriaLabel?: string;
  saveAriaLabel?: string;
  voiceAriaLabel?: string;
  stopVoiceAriaLabel?: string;
  pauseVoiceAriaLabel?: string;
  resumeVoiceAriaLabel?: string;
  cancelEditAriaLabel?: string;
  deleteVoiceAriaLabel?: string;
  deleteFileAriaLabel?: string;
}

// What a styled() wrapper may pass on besides the props.
type StyledComponentProps = { as?: React.ElementType; theme?: unknown };

export const InputMessage: React.FC<InputMessageProps> = ({
  className,
  placeholder,
  editingProps,
  hiddenSend = false,
  message: initialMessage,
  files: initialFiles,
  voiceFiles: initialVoiceFiles,
  imageRequiredText,
  sendWarning,
  sendAddon,
  header,
  onStop,
  stopAriaLabel,
  disabled = false,
  sendDisabled = false,
  sendDisabledReason,
  sendLoading = false,
  textAreaDisabled = false,
  messageSubmitKey = 'enter',
  concatenateText,
  uploadFileLimit = 20,
  concatenateVideo,
  hideUploadFile = false,
  uploadFileDisabled = false,
  uploadFileAccept,
  autoFocus = true,
  voice = false,
  onChange,
  handleImageClick,
  onFilesChange,
  onVoiceFilesChange,
  onTextAreaChange,
  onSend,
  onFocus,
  onBlur,
  onKeyDown,
  emitError,
  actions,
  attachAriaLabel,
  sendAriaLabel,
  saveAriaLabel,
  voiceAriaLabel,
  stopVoiceAriaLabel,
  pauseVoiceAriaLabel,
  resumeVoiceAriaLabel,
  cancelEditAriaLabel,
  deleteVoiceAriaLabel,
  deleteFileAriaLabel,
  ...props
}) => {
  const [dragActive, setDragActive] = useState(false);

  const {
    files,
    setFiles,
    handleFilePaste,
    handleFileInputChange,
    handleSideUploadFiles,
    handleDeleteFile,
  } = useFiles({
    uploadFileAccept,
    uploadFileLimit,
    uploadFileDisabled,
    initialFiles,
    emitError,
    onFilesChange,
  });

  const {
    voiceFiles,
    isVoiceRecording,
    isVoicePaused,
    isVoiceStopping,
    getVoiceRecordingTime,
    setVoiceFiles,
    handleVoiceRecordStart,
    handleVoiceRecordEnd,
    handleVoiceResume,
    handleVoicePause,
    handleVoiceFileDelete,
  } = useVoice({
    initialVoiceFiles,
    onVoiceFilesChange,
  });

  const [message, setMessage] = useControllableState({
    value: initialMessage,
    defaultValue: '',
    onChange,
  });

  // Один путь для Enter и кнопки: оба очищают поле, файлы и голосовые
  const send = useEventCallback(() => {
    onSend?.(message, files);
    setMessage('');
    setFiles([]);
    setVoiceFiles([]);
  });

  // Пока сообщение отправляется, следующее отправить нельзя, а набирать можно
  const isSendDisabled = sendDisabled || sendLoading;

  const {
    textareaRef,
    isFocus,
    sendBlockedCount,
    handleFocus,
    handleBlur,
    handleClick,
    handleChange,
    handleKeyDown,
  } = useInput({
    message,
    setMessage,
    sendDisabled: isSendDisabled,
    disabled: disabled || textAreaDisabled,
    autoFocus,
    messageSubmitKey,
    onSendMessage: send,
    onTextAreaChange,
    onKeyDown,
    onFocus,
    onBlur,
  });

  // Стабильные обработчики: мемоизированные файлы не перерисовываются при вводе
  const imageClick = useEventCallback(handleImageClick);
  const handleStableImageClick = useCallback(
    (file: IInputMessageFile) => imageClick(file) ?? file,
    [imageClick],
  );

  const handleSend = useCallback<React.MouseEventHandler<HTMLButtonElement>>(
    (event) => {
      event.stopPropagation();
      send();
      // Курсор обратно в поле, чтобы печатать дальше; на тач-экране клавиатуру не открываем
      if (!isTouchDevice()) textareaRef.current?.focus();
    },
    [send, textareaRef],
  );

  const chatWidthStyle = useChatWidthStyle();
  const rootClassName = getInputMessageClassName({
    active: isFocus,
    disabled,
    readOnly: textAreaDisabled || isVoiceRecording,
    dragActive,
  });

  const videoFiles = files?.filter((f) => f.native.type.startsWith('video/'));

  // A styled() wrapper with `forwardedAs` picks the element of the field, as
  // it did when that was a styled component; `theme` never reached the DOM.
  const {
    as: TextArea = 'textarea',
    ...textAreaProps
  }: typeof props & StyledComponentProps = props;
  delete textAreaProps.theme;
  // Пропсы InputMessage, которых нет у <textarea>: не отдаём их в DOM
  delete textAreaProps.uploadFileText;
  delete textAreaProps.configureOptions;

  return (
    <div
      className={className ? `${rootClassName} ${className}` : rootClassName}
      style={chatWidthStyle}
      onClick={handleClick}
      onDragEnter={() => setDragActive(true)}
      onDragLeave={() => setDragActive(false)}
      onDragOver={(event) => {
        event.stopPropagation();
        event.preventDefault();
        return false;
      }}
      onDrop={async (event) => {
        if (event.dataTransfer.files.length > 0) {
          event.stopPropagation();
          event.preventDefault();
          await handleSideUploadFiles([...event.dataTransfer.files]);
          setDragActive(false);
          return false;
        }
      }}
    >
      <div className={classes.content}>
        <div className={classes.actions}>
          {!hideUploadFile && (
            <InputMessageUploadControl
              filesCount={files.length}
              uploadFileLimit={uploadFileLimit}
              disabled={disabled || uploadFileDisabled}
              uploadFileAccept={uploadFileAccept}
              attachAriaLabel={attachAriaLabel}
              onFileInputChange={handleFileInputChange}
            />
          )}
          {actions}
        </div>
        <div
          className={classes.main}
          onClick={handleClick}
        >
          {header && (
            <div
              className={classes.header}
              onClick={stopPropagation}
            >
              {header}
            </div>
          )}
          {editingProps?.isEditing && (
            <div className={classes.edit}>
              <IconProvider size={24}>
                <EditIcon />
              </IconProvider>
              <div className={classes['edit-content']}>
                <div className={classes['edit-info']}>
                  <Typography
                    variant="body-l-regular"
                    className={classes['edit-title']}
                  >
                    {editingProps.editingTitle}
                  </Typography>
                  <div className={classes['edit-texts']}>
                    <Typography
                      variant="body-m-regular"
                      className={inputMessageEditFilesClassName}
                    >
                      {editingProps.editFiles}
                    </Typography>
                    <Typography
                      variant="body-m-regular"
                      className={classes['edit-text']}
                    >
                      {editingProps.editString}
                    </Typography>
                  </div>
                </div>
                {/* eslint-disable-next-line react/button-has-type -- no type, as the styled button had */}
                <button
                  className={classes['edit-close']}
                  aria-label={cancelEditAriaLabel}
                  onClick={editingProps.resetEdit}
                >
                  <IconProvider size={18}>
                    <CloseIcon />
                  </IconProvider>
                </button>
              </div>
            </div>
          )}
          {isVoiceRecording && (
            <InputMessageVoiceRecordTimer
              paused={isVoicePaused || isVoiceStopping}
              getRecordingTime={getVoiceRecordingTime}
            />
          )}
          <InputMessageFiles
            files={files}
            handleImageClick={handleImageClick && handleStableImageClick}
            handleDeleteFile={handleDeleteFile}
            deleteFileAriaLabel={deleteFileAriaLabel}
          />
          {imageRequiredText && (
            <InputMessageWarning>{imageRequiredText}</InputMessageWarning>
          )}
          {sendWarning && (
            <InputMessageWarning>{sendWarning}</InputMessageWarning>
          )}
          {/* Live region смонтирован заранее: экранный диктор объявляет то, что в нём появилось */}
          <div
            className={classes.status}
            role="status"
          >
            {sendBlockedCount > 0 && sendDisabledReason && (
              // Новый узел на каждую попытку, чтобы причину объявили снова
              <InputMessageWarning key={sendBlockedCount}>
                {sendDisabledReason}
              </InputMessageWarning>
            )}
          </div>
          {voiceFiles.length > 1 && (
            <InputMessageWarning>{concatenateText}</InputMessageWarning>
          )}
          {videoFiles.length > 1 && (
            <InputMessageWarning>{concatenateVideo}</InputMessageWarning>
          )}
          <InputMessageVoiceFileList
            voiceFiles={voiceFiles}
            onDelete={handleVoiceFileDelete}
            deleteVoiceAriaLabel={deleteVoiceAriaLabel}
          />
          {(!textAreaDisabled ||
            (textAreaDisabled &&
              placeholder &&
              files.length !== uploadFileLimit) ||
            (textAreaDisabled && message)) && (
            <TextArea
              {...textAreaProps}
              className={getInputMessageTextAreaClassName(disabled)}
              ref={textareaRef}
              value={message}
              placeholder={placeholder}
              disabled={disabled || textAreaDisabled}
              style={{ ...props.style, height: TEXTAREA_MIN_HEIGHT }}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onPaste={handleFilePaste}
            />
          )}
        </div>
        <div className={classes.buttons}>
          <InputMessageSendControls
            voice={voice}
            hiddenSend={hiddenSend}
            disabled={disabled}
            sendDisabled={isSendDisabled}
            sendLoading={sendLoading}
            isEditing={!!editingProps?.isEditing}
            isVoiceRecording={isVoiceRecording}
            isVoicePaused={isVoicePaused}
            sendAddon={sendAddon}
            onStop={onStop}
            stopAriaLabel={stopAriaLabel}
            sendAriaLabel={sendAriaLabel}
            saveAriaLabel={saveAriaLabel}
            voiceAriaLabel={voiceAriaLabel}
            stopVoiceAriaLabel={stopVoiceAriaLabel}
            pauseVoiceAriaLabel={pauseVoiceAriaLabel}
            resumeVoiceAriaLabel={resumeVoiceAriaLabel}
            onSend={handleSend}
            onVoiceRecordStart={handleVoiceRecordStart}
            onVoiceRecordEnd={handleVoiceRecordEnd}
            onVoicePause={handleVoicePause}
            onVoiceResume={handleVoiceResume}
          />
        </div>
      </div>
    </div>
  );
};

export * from './types';
export * from './input-files';
