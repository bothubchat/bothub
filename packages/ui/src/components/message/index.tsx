import React, { ReactNode, useEffect, useMemo, useRef } from 'react';
import { Avatar } from '@/ui/components/avatar';
import { Typography } from '@/ui/components/typography';
import {
  getMessageAvatarWrapperClassName,
  getMessageBackgroundStyle,
  getMessageBlockClassName,
  getMessageBottomPanelClassName,
  getMessageClassNames,
  getMessageColor,
  getMessageNameClassName,
  getMessageWrapperClassName,
  hasMessageColorClass,
  MESSAGE_AVATAR_SIZE,
  messageClasses as classes,
} from './class-names';
import {
  MessageActionEventHandler,
  MessageCodeCopyEventHandler,
  MessageCopyEventHandler,
  MessageTimestampPosition,
  MessageVariant,
  MessageVersionEventHandler,
} from './types';
import { Loader } from '@/ui/components/loader';
import { Skeleton } from '@/ui/components/skeleton';
import { useTheme } from '@/ui/theme';
import { useEventCallback } from '@/ui/utils';
import { MessageProvider } from './context';
import { MessageComponentsProps, MessageParagraph } from './components';
import { MessageMarkdown } from './markdown';
import { MessageBlockScroller } from './block-scroller';
import { MessageTimestamp } from './timestamp';
import { MessageActions } from './actions';
import { MessageVersions } from './versions';
import {
  getMarkdownPlainText,
  getRichText,
  getTelegramText,
  preloadRichText,
} from './rich-text';

export interface MessageProps {
  id?: string;
  content?: string;
  className?: string;
  variant?: MessageVariant;
  color?: string;
  name?: string;
  tags?: React.ReactNode;
  avatar?: React.ReactNode;
  transaction?: React.ReactNode;
  edited?: boolean;
  editedText?: string;
  disableModal?: boolean;
  disableResend?: boolean;
  disableEdit?: boolean;
  disableDelete?: boolean;
  disableUpdate?: boolean;
  disableCopy?: boolean;
  disableFork?: boolean;
  disableDownload?: boolean;
  disableEncryption?: boolean;
  hasCacheTokens?: boolean;
  forkSelected?: boolean;
  copyPlainText?: string | null;
  copyTgText?: string | null;
  editText?: string | null;
  editOutOfMenu?: boolean;
  resendText?: string | null;
  deleteText?: string | null;
  onReportText?: string | null;
  updateTooltipLabel?: string | null;
  copyTooltipLabel?: string | null;
  forkTooltipLabel?: string | null;
  downloadTooltipLabel?: string | null;
  encryptionTooltipLabel?: string | null;
  cacheTokenTooltipLabel?: string | null;
  /**
   * Название меню «ещё»: имя его кнопки для скринридера и заголовок шторки,
   * которой меню открывается на телефоне
   */
  menuText?: string | null;
  typing?: boolean;
  timestamp?: string | number;
  /**
   * Не используется: время стоит в строке под сообщением. Оставлен, чтобы
   * не ломать тех, кто его передаёт
   */
  // eslint-disable-next-line react/no-unused-prop-types
  timestampPosition?: MessageTimestampPosition;
  skeleton?: boolean;
  buttons?: ReactNode;
  /**
   * Вложения сообщения — MessageFiles с MessageFile. Стоят над текстом: у
   * пользователя над пузырём, у ответа под именем
   */
  attachments?: ReactNode;
  after?: ReactNode;
  components?: MessageComponentsProps;
  children?: ReactNode;
  version?: number;
  totalVersions?: number;
  hideActions?: boolean;
  /**
   * Свои действия в ряду под сообщением, между «повторить» и «форк»: оценка,
   * озвучка. Собираются из MessageActionButton
   */
  actionsAddon?: ReactNode;
  loader?: boolean;
  onCopy?: MessageCopyEventHandler;
  onCodeCopy?: MessageCodeCopyEventHandler;
  onEdit?: MessageActionEventHandler;
  // onResend?: MessageActionEventHandler;
  onDelete?: MessageActionEventHandler;
  onUpdate?: MessageActionEventHandler;
  onReport?: MessageActionEventHandler;
  onFork?: MessageActionEventHandler;
  onNextVersion?: MessageVersionEventHandler;
  onPrevVersion?: MessageVersionEventHandler;
  onDownload?: () => void;
}

const getPlainText = (html: HTMLElement) => {
  const clipboardItem = new ClipboardItem({
    'text/plain': new Blob([html.innerText.replace(/\n{3,}/g, '\n\n')], {
      type: 'text/plain',
    }),
  });
  return [clipboardItem];
};

const isSupportedColor = (color: string) =>
  typeof CSS === 'object' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('background', color);

const MessageBase: React.FC<MessageProps> = ({
  id,
  content,
  className,
  variant = 'user',
  color: colorProp = 'default',
  name,
  tags,
  avatar,
  transaction,
  edited = false,
  editedText,
  disableModal = false,
  disableResend = false,
  disableEdit = false,
  disableDelete = false,
  disableUpdate = false,
  disableCopy = false,
  disableFork = true,
  disableDownload = true,
  disableEncryption = true,
  hasCacheTokens = false,
  forkSelected = false,
  editOutOfMenu = false,
  copyPlainText,
  copyTgText,
  editText,
  resendText,
  deleteText,
  onReportText,
  downloadTooltipLabel,
  updateTooltipLabel,
  copyTooltipLabel,
  forkTooltipLabel,
  encryptionTooltipLabel,
  cacheTokenTooltipLabel,
  menuText,
  typing = false,
  timestamp,
  skeleton = false,
  buttons,
  attachments,
  after,
  components,
  children,
  version,
  totalVersions,
  hideActions,
  actionsAddon,
  loader,
  onCopy,
  onCodeCopy,
  onEdit,
  // onResend,
  onDelete,
  onUpdate,
  onReport,
  onFork,
  onNextVersion,
  onPrevVersion,
  onDownload,
}) => {
  const theme = useTheme();
  const messageRef = useRef<HTMLDivElement | null>(null);
  const messageBlockContentRef = useRef<HTMLDivElement | null>(null);
  // The handlers keep their identity, so the context and the memoized
  // children don't rerender on every streaming chunk, and they always read
  // the latest content and onCopy.
  const handlePlainTextCopy = useEventCallback(() => {
    // An answer is markdown: its rendered text has no list numbers (they are
    // drawn by CSS) and has the labels of its buttons.
    if (variant !== 'user' && content) {
      return onCopy?.(getMarkdownPlainText(content));
    }
    if (messageBlockContentRef.current) {
      return onCopy?.(getPlainText(messageBlockContentRef.current));
    }
  });

  const handleTgTextCopy = useEventCallback(() => {
    if (content) {
      return onCopy?.(getTelegramText(content));
    }
  });

  // No await before onCopy: the clipboard is written within the click.
  const handleRichTextCopy = useEventCallback(() => {
    if (content) {
      return onCopy?.(getRichText(content));
    }
  });

  const handleCodeCopy = useEventCallback(onCodeCopy);

  const canCopy = !disableCopy && !hideActions && !skeleton && !!onCopy;
  useEffect(() => {
    if (canCopy) {
      preloadRichText();
    }
  }, [canCopy]);

  const color = useMemo(
    () => (colorProp && isSupportedColor(colorProp) ? colorProp : 'default'),
    [colorProp],
  );

  const classNames = getMessageClassNames(variant);

  return (
    <MessageProvider
      variant={variant}
      color={color}
      typing={typing}
      onCopy={handlePlainTextCopy}
      // Stays undefined without a handler, as before.
      onCodeCopy={onCodeCopy && handleCodeCopy}
    >
      <div
        ref={messageRef}
        className={getMessageWrapperClassName(variant, forkSelected)}
      >
        <div className={classNames.column}>
          <div
            className={
              className ? `${classNames.root} ${className}` : classNames.root
            }
            data-date={timestamp}
          >
            <div className={classNames.content}>
              {name && (
                <div className={classNames.top}>
                  {typeof name === 'string' && (
                    <div className={classes.sender}>
                      <Typography
                        variant="body-m-regular"
                        className={getMessageNameClassName(color, variant)}
                      >
                        {name}
                      </Typography>
                      {tags}
                    </div>
                  )}
                  {typeof name !== 'string' && <div />}
                </div>
              )}
              {typeof name !== 'string' && name}
              <div
                className={getMessageAvatarWrapperClassName(variant, !!name)}
              >
                <Avatar
                  size={MESSAGE_AVATAR_SIZE}
                  className={classes.avatar}
                >
                  {avatar}
                </Avatar>
              </div>

              {attachments && (
                <div className={classNames.attachments}>{attachments}</div>
              )}
              <div className={classes['block-wrapper']}>
                <div
                  className={getMessageBlockClassName(color, variant)}
                  // Only a bubble with a color of its own has a style
                  style={
                    variant === 'user' && !hasMessageColorClass(color)
                      ? getMessageBackgroundStyle(color)
                      : undefined
                  }
                >
                  <MessageBlockScroller color={getMessageColor(color, variant)}>
                    <div
                      ref={messageBlockContentRef}
                      className={classes['block-content']}
                      // По нему пузырь без содержимого узнаёт, что он пуст
                      data-message-content
                    >
                      <>
                        {!skeleton &&
                          (!loader ? (
                            <>
                              {typeof children === 'string' && (
                                <MessageMarkdown components={components}>
                                  {children}
                                </MessageMarkdown>
                              )}
                              {typeof children !== 'string' && children}
                            </>
                          ) : (
                            <MessageParagraph disableMargin>
                              <Loader />
                            </MessageParagraph>
                          ))}
                        {skeleton && (
                          <MessageParagraph disableMargin>
                            <Skeleton
                              width={260}
                              opacity={[
                                theme.mode === 'light' ? 0.1 : 0.15,
                                theme.mode === 'light' ? 0.225 : 0.45,
                              ]}
                              colors={[
                                variant === 'user'
                                  ? theme.colors.base.white
                                  : theme.tokens.textSecondary,
                              ]}
                            />
                          </MessageParagraph>
                        )}
                        {after}
                      </>
                    </div>
                  </MessageBlockScroller>
                </div>
              </div>
              <div
                className={getMessageBottomPanelClassName(variant, !!buttons)}
              >
                {!skeleton && !hideActions && (
                  <MessageActions
                    id={id}
                    onDownload={onDownload}
                    disableDownload={disableDownload}
                    message={content}
                    variant={variant}
                    skeleton={skeleton}
                    disableModal={disableModal}
                    disableResend={disableResend}
                    disableEdit={disableEdit}
                    disableDelete={disableDelete}
                    disableUpdate={disableUpdate}
                    disableCopy={disableCopy}
                    disableFork={disableFork}
                    disableEncryption={disableEncryption}
                    hasCacheTokens={hasCacheTokens}
                    forkSelected={forkSelected}
                    editOutOfMenu={editOutOfMenu}
                    copyPlainText={copyPlainText}
                    copyTgText={copyTgText}
                    editText={editText}
                    resendText={resendText}
                    deleteText={deleteText}
                    onReportText={onReportText}
                    downloadTooltipLabel={downloadTooltipLabel}
                    updateTooltipLabel={updateTooltipLabel}
                    copyTooltipLabel={copyTooltipLabel}
                    forkTooltipLabel={forkTooltipLabel}
                    encryptionTooltipLabel={encryptionTooltipLabel}
                    cacheTokenTooltipLabel={cacheTokenTooltipLabel}
                    menuAriaLabel={menuText}
                    onEdit={onEdit}
                    onResend={onUpdate}
                    onDelete={onDelete}
                    onUpdate={onUpdate}
                    onReport={onReport}
                    onFork={onFork}
                    onPlainTextCopy={handlePlainTextCopy}
                    onTgCopy={handleTgTextCopy}
                    onCopy={handleRichTextCopy}
                    addon={actionsAddon}
                  />
                )}

                <MessageVersions
                  id={id}
                  version={version}
                  totalVersions={totalVersions}
                  onNextVersion={onNextVersion}
                  onPrevVersion={onPrevVersion}
                  variant={variant}
                />
                {/* Стоимость — одним блоком с действиями, время — у края */}
                {transaction && (
                  <div
                    className={classNames.blockTransaction}
                    data-message-reveal={variant === 'user' || undefined}
                  >
                    {transaction}
                  </div>
                )}
                <div className={classNames.meta}>
                  <MessageTimestamp
                    // Пометка «изменено» стоит только у своих сообщений
                    edited={variant === 'user' && edited}
                    editedText={editedText}
                    time={timestamp}
                  />
                </div>
              </div>
            </div>
          </div>
          {buttons && <div className={classNames.buttons}>{buttons}</div>}
        </div>
      </div>
    </MessageProvider>
  );
};

// While a reply streams, only the message whose props changed rerenders.
export const Message: React.FC<MessageProps> = React.memo(MessageBase);
Message.displayName = 'Message';

export * from './types';
export * from './parts';
export { ActionButton as MessageActionButton } from './actions/action-button';
export * from './context';
export * from './list';
export * from './copy';
export * from './markdown';
export * from './markdown/static';
export * from './components';
export * from './badge-progress';
export * from './button';
export * from './file';
export * from './voice';
export * from './reasoning-block';
export * from './search-results';
export * from './video';
export * from './music';
