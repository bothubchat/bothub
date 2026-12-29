import React, { memo } from 'react';
import { IconProvider } from '@/ui/components/icon';
import { IInputMessageFile } from './types';
import { Chip } from '@/ui/components/chip';
import { chipClasses } from '@/ui/components/chip/class-names';
import { Image } from '@/ui/components/image';
import {
  AttachFileIcon,
  PdfIcon,
  TxtIcon,
  WordIcon,
  XlsIcon,
} from '@/ui/icons';
import { inputMessageClasses as classes } from './class-names';
import { Button } from '../button';
import { Menu } from '../menu';
import { Typography } from '../typography';
import { getFileKeys, isImageFileName, withLivePreviewUrl } from './utils';
import { useFileThumbnail } from './thumbnail';

export interface InputMessageFilesProps {
  files: IInputMessageFile[];
  handleDeleteFile?: (index: number) => void;
  handleImageClick?: (payload: IInputMessageFile) => IInputMessageFile;
  deleteFileAriaLabel?: string;
}

const VISIBLE_FILES_COUNT = 3;

/**
 * Уменьшенная копия картинки, а не превью в полный кадр. Без неё (браузер
 * не умеет, файл с сервера без данных) — превью, как раньше
 */
const InputMessageFileImage: React.FC<{ file: IInputMessageFile }> = ({
  file,
}) => {
  const thumbnail = useFileThumbnail(
    file.native instanceof Blob ? file.native : undefined,
  );
  const src =
    thumbnail === null
      ? (withLivePreviewUrl(file).previewUrl ?? undefined)
      : thumbnail;

  // Пока миниатюра готовится, на её месте скелетон того же размера
  return (
    <Image
      className={chipClasses.image}
      src={src}
      width={18}
      height={18}
      loading="skeleton"
    />
  );
};

const getFileIcon = (file: IInputMessageFile): React.ReactNode => {
  if (file.previewUrl && isImageFileName(file.name)) {
    return <InputMessageFileImage file={file} />;
  }
  if (/\.txt$/i.test(file.name)) {
    return <TxtIcon />;
  }
  if (/\.docx$/i.test(file.name)) {
    return <WordIcon />;
  }
  if (/\.xlsx$/i.test(file.name)) {
    return <XlsIcon />;
  }
  if (/\.pdf$/i.test(file.name)) {
    return <PdfIcon />;
  }

  return <AttachFileIcon />;
};

interface InputMessageFileChipProps
  extends Omit<InputMessageFilesProps, 'files'> {
  file: IInputMessageFile;
  index: number;
}

const InputMessageFileChip: React.FC<InputMessageFileChipProps> = ({
  file,
  index,
  handleDeleteFile,
  handleImageClick,
  deleteFileAriaLabel,
}) => {
  const isImage = Boolean(file.previewUrl) && isImageFileName(file.name);

  return (
    <Chip
      variant="input"
      start={<IconProvider size={18}>{getFileIcon(file)}</IconProvider>}
      isImage={isImage}
      {...(isImage &&
        handleImageClick && {
          onClick: () => handleImageClick(withLivePreviewUrl(file)),
        })}
      {...(handleDeleteFile && {
        onDelete: () => handleDeleteFile(index),
      })}
      deleteAriaLabel={deleteFileAriaLabel}
    >
      {file.name.length > 20 ? `...${file.name.slice(-20)}` : file.name}
    </Chip>
  );
};

export const InputMessageFiles: React.FC<InputMessageFilesProps> = memo(
  ({ files, ...chipProps }) => {
    if (files.length === 0) {
      return null;
    }

    const keys = getFileKeys(files);

    return (
      <div className={classes.files}>
        {files.slice(0, VISIBLE_FILES_COUNT).map((file, index) => (
          <InputMessageFileChip
            key={keys[index]}
            file={file}
            index={index}
            {...chipProps}
          />
        ))}
        {files.length > VISIBLE_FILES_COUNT && (
          <Menu
            trigger={
              <Button
                variant="text"
                className={classes['files-trigger']}
              >
                <Typography variant="body-s-medium">
                  +{files.length - VISIBLE_FILES_COUNT}
                </Typography>
              </Button>
            }
          >
            <div className={classes['files-menu']}>
              {files.slice(VISIBLE_FILES_COUNT).map((file, index) => (
                <InputMessageFileChip
                  key={keys[index + VISIBLE_FILES_COUNT]}
                  file={file}
                  index={index + VISIBLE_FILES_COUNT}
                  {...chipProps}
                />
              ))}
            </div>
          </Menu>
        )}
      </div>
    );
  },
);
