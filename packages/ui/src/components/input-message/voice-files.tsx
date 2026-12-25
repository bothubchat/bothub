import React, { memo } from 'react';
import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { MessageVoice } from '../message';
import { IInputMessageVoiceFile } from './types';
import {
  inputMessageClasses as classes,
  inputMessageVoiceFilesClassName,
} from './class-names';

// One element: the memoized Button doesn't render again with its parent.
const closeIcon = <CloseIcon />;

interface InputMessageVoiceFileProps {
  file: IInputMessageVoiceFile;
  onDelete: (file: IInputMessageVoiceFile) => void;
  deleteVoiceAriaLabel?: string;
}

const InputMessageVoiceFile: React.FC<InputMessageVoiceFileProps> = memo(
  ({ file, onDelete, deleteVoiceAriaLabel }) => (
    <div className={classes['voice-track']}>
      <MessageVoice
        variant="input"
        height={18}
        src={file.src}
        duration={file.duration}
        waveData={file.waveData}
        disableTranscription
      />
      <Button
        variant="text"
        disableHoverColor
        className={classes['voice-delete-button']}
        aria-label={deleteVoiceAriaLabel}
        onClick={() => onDelete(file)}
      >
        {closeIcon}
      </Button>
    </div>
  ),
);

export interface InputMessageVoiceFileListProps {
  voiceFiles: IInputMessageVoiceFile[];
  onDelete: (file: IInputMessageVoiceFile) => void;
  deleteVoiceAriaLabel?: string;
}

/** Плееры голосовых не перерисовываются, пока пользователь печатает */
export const InputMessageVoiceFileList: React.FC<InputMessageVoiceFileListProps> =
  memo(({ voiceFiles, onDelete, deleteVoiceAriaLabel }) => {
    if (voiceFiles.length === 0) {
      return null;
    }

    return (
      <div className={inputMessageVoiceFilesClassName}>
        {voiceFiles.map((file) => (
          <InputMessageVoiceFile
            key={file.src}
            file={file}
            onDelete={onDelete}
            deleteVoiceAriaLabel={deleteVoiceAriaLabel}
          />
        ))}
      </div>
    );
  });
