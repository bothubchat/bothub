import { styled } from 'styled-components';
import { Avatar } from '@/ui/components/avatar';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { ArrowNarrowDownIcon } from '@/ui/icons/arrow-narrow-down';
import { ArrowNarrowLeftIcon } from '@/ui/icons/arrow-narrow-left';
import { ArrowNarrowRightIcon } from '@/ui/icons/arrow-narrow-right';
import { ArrowNarrowUpIcon } from '@/ui/icons/arrow-narrow-up';
import { EditIcon } from '@/ui/icons/edit';
import { MessageTimestampPosition, MessageVariant } from './types';
import { Badge } from '@/ui/components/badge';
import { Scrollbar } from '@/ui/components/scrollbar';
import { MessageImageButton } from './components/image/button';
import {
  coloredBlockClassName,
  getMessageAvatarWrapperClassName,
  getMessageBackgroundStyle,
  getMessageBottomPanelClassName,
  getMessageClassNames,
  getMessageNameClassName,
  getMessageWrapperClassName,
  MESSAGE_AVATAR_SIZE,
  messageClasses as classes,
} from './class-names';

// Message renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for code that uses them directly: they add
// those classes and no rules of their own, and the component id of a part
// with rules is its class, so `${MessageAvatar}` in a styled component
// selects what Message renders too. Called without a template literal, so
// that babel-plugin-styled-components doesn't replace the ids.
//
// The apps render MessageAvatar, MessageTag, MessageTags and
// MessageTransaction, select `${MessageAvatar}` (client) and extend
// MessageTag with styled() (client); the parts of the layout of a message
// are @deprecated.

export interface MessageStyledProps {
  $variant: MessageVariant;
}

export interface MessageStyledWrapperProps extends MessageStyledProps {
  $forkSelected?: boolean;
}

/** @deprecated Use `Message`. */
export const MessageStyledWrapper = styled.div
  .attrs<MessageStyledWrapperProps>(({ $variant, $forkSelected }) => ({
    className: getMessageWrapperClassName($variant, $forkSelected),
  }))
  .withConfig({ componentId: classes.wrapper })({});

/** @deprecated Use `Message` with `buttons`. */
export const MessageStyledWithBottomPanel = styled.div
  .attrs<Partial<MessageStyledProps>>(({ $variant }) => ({
    className: getMessageClassNames($variant).column,
  }))
  .withConfig({ componentId: classes.column })({});

/**
 * @deprecated Use `Message`. The element of a Message that gets its
 * `className`.
 */
export const MessageStyled = styled.div
  .attrs<MessageStyledProps>(({ $variant }) => ({
    className: getMessageClassNames($variant).root,
  }))
  .withConfig({ componentId: classes.root })({});

export interface MessageContentProps {
  $variant: MessageVariant;
}

/** @deprecated Use `Message`. */
export const MessageContent = styled.div
  .attrs<MessageContentProps>(({ $variant }) => ({
    className: getMessageClassNames($variant).content,
  }))
  .withConfig({ componentId: classes.content })({});

/** @deprecated Use `Message` with `name`. */
export const MessageTop = styled.div
  .attrs<Partial<MessageStyledProps>>(({ $variant }) => ({
    className: getMessageClassNames($variant).top,
  }))
  .withConfig({ componentId: classes.top })({});

/** @deprecated Use `Message` with `name` and `tags`. */
export const MessageSender = styled.div
  .attrs({ className: classes.sender })
  .withConfig({ componentId: classes.sender })({});

export interface MessageNameProps {
  $color: string;
  $variant?: MessageVariant;
}

/** @deprecated Use `Message` with `name`. */
export const MessageName = styled(Typography)
  .attrs<MessageNameProps>(({ $color, $variant }) => ({
    variant: 'body-m-regular',
    className: getMessageNameClassName($color, $variant),
  }))
  .withConfig({ componentId: classes.name })({});

export const MessageTags = styled.div``;

export const MessageTag = styled(Badge)``;

export interface MessageAvatarWrapperProps {
  $variant: MessageVariant;
  /** Без имени на телефоне значку не с чем стоять в строке */
  $hasName?: boolean;
}

/** The avatar of a message: Message renders one around its `avatar` too. */
export const MessageAvatar = styled(Avatar)
  .attrs({ size: MESSAGE_AVATAR_SIZE, className: classes.avatar })
  .withConfig({ componentId: classes.avatar })({});

/** @deprecated Use `Message` with `avatar`. */
export const MessageAvatarWrapper = styled.div
  .attrs<MessageAvatarWrapperProps>(({ $variant, $hasName }) => ({
    className: getMessageAvatarWrapperClassName($variant, $hasName),
  }))
  .withConfig({ componentId: classes['avatar-wrapper'] })({});

/** @deprecated Use `Message` with `attachments`. */
export const MessageAttachments = styled.div
  .attrs<MessageStyledProps>(({ $variant }) => ({
    className: getMessageClassNames($variant).attachments,
  }))
  .withConfig({ componentId: classes.attachments })({});

export interface MessageBlockProps {
  $variant: MessageVariant;
  $hexColor: string;
  $skeleton: boolean;
  $hasTimestamp?: boolean;
  $timestampPosition?: MessageTimestampPosition;
}

/** @deprecated Use `Message`. */
export const MessageBlockWrapper = styled.div
  .attrs({ className: classes['block-wrapper'] })
  .withConfig({ componentId: classes['block-wrapper'] })({});

/** @deprecated Use `Message` with `color`. */
export const MessageBlock = styled.div
  .attrs<MessageBlockProps>(({ $variant, $hexColor }) =>
    $variant === 'user'
      ? {
          className: coloredBlockClassName,
          style: getMessageBackgroundStyle($hexColor),
        }
      : { className: classes.block },
  )
  .withConfig({ componentId: classes.block })({});

export interface MessageBlockBottomPanelProps {
  $variant: MessageVariant;
  /** Под пузырём есть кнопки: строке действий нельзя на них наезжать */
  $inFlow?: boolean;
}

/** @deprecated Use `Message`. */
export const MessageBlockBottomPanel = styled.div
  .attrs<MessageBlockBottomPanelProps>(({ $variant, $inFlow }) => ({
    className: getMessageBottomPanelClassName($variant, $inFlow),
  }))
  .withConfig({ componentId: classes['bottom-panel'] })({});

/** @deprecated Use `Message` with `timestamp`. */
export const MessageBlockMeta = styled.div
  .attrs<MessageStyledProps>(({ $variant }) => ({
    className: getMessageClassNames($variant).meta,
  }))
  .withConfig({ componentId: classes.meta })({});

/** @deprecated A part of the row of actions of `Message`. */
export const MessageActionsReserve = styled.div
  .attrs<MessageStyledProps>(({ $variant }) => ({
    className: getMessageClassNames($variant).actionsReserve,
  }))
  .withConfig({ componentId: classes['actions-reserve'] })({});

/** @deprecated Use `Message` with `transaction`. */
export const MessageBlockTransaction = styled.div
  .attrs<Partial<MessageStyledProps>>(({ $variant }) => ({
    className: getMessageClassNames($variant).blockTransaction,
  }))
  .withConfig({ componentId: classes['block-transaction'] })({});

/** @deprecated Use `Scrollbar` with `variant="secondary"`. */
export const MessageBlockScrollbarWrapper = styled(Scrollbar).attrs({
  variant: 'secondary',
})``;

/** @deprecated Use `Message`. */
export const MessageBlockContent = styled.div
  .attrs<{ $variant: MessageVariant }>({
    className: classes['block-content'],
  })
  .withConfig({ componentId: classes['block-content'] })({});

/** @deprecated Not used by `Message`. */
export const MessageBlockTextArea = styled.span
  .attrs({
    role: 'textbox',
    contentEditable: true,
    suppressContentEditableWarning: true,
    className: classes['text-area'],
  })
  .withConfig({ componentId: classes['text-area'] })({});

/** @deprecated Use `Message` with `buttons`. */
export const MessageButtonsStyled = styled.div
  .attrs<Partial<MessageStyledProps>>(({ $variant }) => ({
    className: getMessageClassNames($variant).buttons,
  }))
  .withConfig({ componentId: classes.buttons })({});

/** The text of the `transaction` of a message: what it cost. */
export const MessageTransaction = styled(Typography)
  .attrs({ variant: 'body-m-regular', className: classes.transaction })
  .withConfig({ componentId: classes.transaction })({});

export const MessageAction = styled(Button).attrs({
  variant: 'text',
  iconSize: 18,
})``;

export const MessageEditAction = styled(MessageAction).attrs({
  children: <EditIcon />,
})``;

export const MessageImageLeftArrowButton = styled(MessageImageButton)
  .attrs({
    variant: 'primary-transparent',
    zone: true,
    children: <ArrowNarrowLeftIcon />,
    className: classes['image-left-arrow'],
  })
  .withConfig({ componentId: classes['image-left-arrow'] })({});

export const MessageImageRightArrowButton = styled(MessageImageButton)
  .attrs({
    variant: 'primary-transparent',
    zone: true,
    children: <ArrowNarrowRightIcon />,
    className: classes['image-right-arrow'],
  })
  .withConfig({ componentId: classes['image-right-arrow'] })({});

export const MessageImageTopArrowButton = styled(MessageImageButton)
  .attrs({
    variant: 'primary-transparent',
    zone: true,
    children: <ArrowNarrowUpIcon />,
    className: classes['image-top-arrow'],
  })
  .withConfig({ componentId: classes['image-top-arrow'] })({});

export const MessageImageBottomArrowButton = styled(MessageImageButton)
  .attrs({
    variant: 'primary-transparent',
    zone: true,
    children: <ArrowNarrowDownIcon />,
    className: classes['image-bottom-arrow'],
  })
  .withConfig({ componentId: classes['image-bottom-arrow'] })({});
