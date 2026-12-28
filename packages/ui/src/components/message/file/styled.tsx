import { styled } from 'styled-components';
import { MessageColor, MessageVariant } from '../types';
import {
  getMessageFileClassName,
  getMessageFileTileProps,
  messageFileClasses as classes,
} from './class-names';

// MessageFile renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own. The
// component id of each one is its class, so `${MessageFileName}` in a styled
// component still selects the name of every MessageFile. They are called
// without a template literal, so that babel-plugin-styled-components doesn't
// replace the id.

export interface MessageFileStyledProps {
  /** С превью картинки плитка крупнее, а поля карточки меньше */
  $withPreview?: boolean;
}

/** @deprecated Use `MessageFile`. */
export const MessageFileStyled = styled.a
  .attrs<MessageFileStyledProps>(({ $withPreview }) => ({
    className: getMessageFileClassName(!!$withPreview),
  }))
  .withConfig({ componentId: classes.root })({});

export interface MessageFileTileProps {
  /** Цвет типа файла: им написано расширение, им же подкрашена плитка */
  $tint: string;
}

/** @deprecated Use `MessageFile`. */
export const MessageFileTile = styled.span
  .attrs<MessageFileTileProps>(({ $tint, style }) => {
    const tile = getMessageFileTileProps($tint);

    return {
      className: tile.className,
      style: tile.style && { ...tile.style, ...style },
    };
  })
  .withConfig({ componentId: classes.tile })({});

/** @deprecated Use `MessageFile` with `preview`. */
export const MessageFilePreview = styled.img
  .attrs({ className: classes.preview })
  .withConfig({ componentId: classes.preview })({});

/** @deprecated Use `MessageFile`. */
export const MessageFileInfo = styled.div
  .attrs({ className: classes.info })
  .withConfig({ componentId: classes.info })({});

export interface MessageFileNameProps {
  /** Не используется: карточка выглядит одинаково у любого сообщения */
  $variant?: MessageVariant;
}

/** @deprecated Use `MessageFile` with `name`. */
export const MessageFileName = styled.span
  .attrs<MessageFileNameProps>({ className: classes.name })
  .withConfig({ componentId: classes.name })({});

export interface MessageFileSizeProps {
  $variant?: MessageVariant;
  $color?: MessageColor;
}

/** @deprecated Use `MessageFile` with `size`. */
export const MessageFileSize = styled.span
  .attrs<MessageFileSizeProps>({ className: classes.size })
  .withConfig({ componentId: classes.size })({});

/** Несколько файлов: стопкой, у того же края, что и сообщение */
export const MessageFiles = styled.div
  .attrs({ className: classes.files })
  .withConfig({ componentId: classes.files })({});
