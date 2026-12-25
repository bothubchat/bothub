// The CSS of Typography and Avatar first: the name, the cost and the avatar
// of a message are those components with a class of this module, which
// overrides their font, color and radius at the same specificity. Their
// modules, not the components: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/avatar/styles.module.scss';
import type React from 'react';
import { themeVariableName } from '@/ui/theme/vars';
import classes from './styles.module.scss';
import type { MessageColor, MessageVariant } from './types';

export { classes as messageClasses };

/** The `size` of the avatar of a message; a phone scales it down in CSS. */
export const MESSAGE_AVATAR_SIZE = 30;

/**
 * The custom property of a bubble with a color of its own, not one of the
 * classes: set inline.
 */
export const messageBackgroundProperty = '--bothub-message-background';

/** The classes of the parts that depend only on the variant of a message. */
interface MessageVariantClassNames {
  wrapper: string;
  column: string;
  root: string;
  content: string;
  top: string;
  name: string;
  /** With a name; see `getMessageAvatarWrapperClassName`. */
  avatarWrapper: string;
  attachments: string;
  block: string;
  /** With `buttons`; see `getMessageBottomPanelClassName`. */
  bottomPanel: string;
  meta: string;
  actionsReserve: string;
  blockTransaction: string;
  buttons: string;
}

// Built once: a message, rendered on every streamed chunk, only looks them
// up.
const variantClassNames: Record<MessageVariant, MessageVariantClassNames> = {
  user: {
    wrapper: `${classes.wrapper} ${classes['wrapper-user']}`,
    column: `${classes.column} ${classes['column-user']}`,
    root: `${classes.root} ${classes.user}`,
    content: `${classes.content} ${classes['content-user']}`,
    top: `${classes.top} ${classes['top-user']}`,
    name: `${classes.name} ${classes['name-user']}`,
    avatarWrapper: `${classes['avatar-wrapper']} ${classes['avatar-wrapper-user']}`,
    attachments: `${classes.attachments} ${classes['attachments-user']}`,
    block: `${classes.block} ${classes['block-user']}`,
    bottomPanel: `${classes['bottom-panel']} ${classes['bottom-panel-user']}`,
    meta: classes.meta,
    actionsReserve: `${classes['actions-reserve']} ${classes['actions-reserve-user']}`,
    blockTransaction: `${classes['block-transaction']} ${classes.reveal}`,
    buttons: `${classes.buttons} ${classes['buttons-user']}`,
  },
  assistant: {
    wrapper: `${classes.wrapper} ${classes['wrapper-assistant']}`,
    column: `${classes.column} ${classes['column-assistant']}`,
    root: `${classes.root} ${classes.assistant}`,
    content: `${classes.content} ${classes['content-assistant']}`,
    top: `${classes.top} ${classes['top-assistant']}`,
    name: classes.name,
    avatarWrapper: classes['avatar-wrapper'],
    attachments: `${classes.attachments} ${classes['attachments-assistant']}`,
    block: classes.block,
    bottomPanel: `${classes['bottom-panel']} ${classes['bottom-panel-assistant']}`,
    meta: `${classes.meta} ${classes['meta-assistant']}`,
    actionsReserve: `${classes['actions-reserve']} ${classes['actions-reserve-assistant']}`,
    blockTransaction: classes['block-transaction'],
    buttons: classes.buttons,
  },
};

// Without a variant, which only the exported styled parts may be: the rules
// of an answer where there were two branches, the base ones where there was
// a branch for each variant.
const otherClassNames: MessageVariantClassNames = {
  ...variantClassNames.assistant,
  wrapper: classes.wrapper,
  column: `${classes.column} ${classes['column-fit']}`,
  root: classes.root,
  content: classes.content,
  meta: classes.meta,
};

export const getMessageClassNames = (
  variant: MessageVariant | undefined,
): MessageVariantClassNames =>
  (variant && variantClassNames[variant]) ?? otherClassNames;

export const getMessageWrapperClassName = (
  variant: MessageVariant | undefined,
  forkSelected: boolean | undefined,
): string => {
  const { wrapper } = getMessageClassNames(variant);

  return forkSelected ? `${wrapper} ${classes['fork-selected']}` : wrapper;
};

export const getMessageNameClassName = (
  color: MessageColor,
  variant: MessageVariant | undefined,
): string => {
  const { name } = getMessageClassNames(variant);

  switch (color) {
    case 'green':
      return `${name} ${classes['name-green']}`;
    case 'purple':
      return `${name} ${classes['name-purple']}`;
    default:
      return name;
  }
};

export const getMessageAvatarWrapperClassName = (
  variant: MessageVariant | undefined,
  hasName: boolean | undefined,
): string => {
  const { avatarWrapper } = getMessageClassNames(variant);

  return hasName
    ? avatarWrapper
    : `${avatarWrapper} ${classes['avatar-wrapper-nameless']}`;
};

/** `inFlow`: there are `buttons` under the message. */
export const getMessageBottomPanelClassName = (
  variant: MessageVariant | undefined,
  inFlow: boolean | undefined,
): string => {
  const { bottomPanel } = getMessageClassNames(variant);

  return variant === 'user' && !inFlow
    ? `${bottomPanel} ${classes['bottom-panel-overlap']}`
    : bottomPanel;
};

const themeColor = (path: string): string => `var(${themeVariableName(path)})`;

const userColor = themeColor('tokens.messageUserBackground');
const assistantColor = themeColor('tokens.borderSecondary');
const greenColor = themeColor('colors.gpt3');
const purpleColor = themeColor('colors.gpt4');

/**
 * The color of a message as a CSS value: the background of a bubble (as the
 * `block-user`, `block-green` and `block-purple` classes) and of the shadows
 * of its horizontal scroll.
 */
export const getMessageColor = (
  color: MessageColor,
  variant: MessageVariant,
): string => {
  switch (color) {
    case 'default':
      return variant === 'user' ? userColor : assistantColor;
    case 'green':
      return greenColor;
    case 'purple':
      return purpleColor;
    default:
      return color;
  }
};

/** Whether a class sets the background of a bubble of this color. */
export const hasMessageColorClass = (color: MessageColor): boolean =>
  color === 'default' || color === 'green' || color === 'purple';

const greenBlockClassName = `${variantClassNames.user.block} ${classes['block-green']}`;
const purpleBlockClassName = `${variantClassNames.user.block} ${classes['block-purple']}`;
/** A bubble with a color of its own, see `getMessageBackgroundStyle`. */
export const coloredBlockClassName = `${variantClassNames.user.block} ${classes['block-colored']}`;

export const getMessageBlockClassName = (
  color: MessageColor,
  variant: MessageVariant,
): string => {
  if (variant !== 'user') {
    return classes.block;
  }

  switch (color) {
    case 'default':
      return variantClassNames.user.block;
    case 'green':
      return greenBlockClassName;
    case 'purple':
      return purpleBlockClassName;
    default:
      return coloredBlockClassName;
  }
};

/** The background of a `coloredBlockClassName` bubble, any CSS value. */
export const getMessageBackgroundStyle = (color: string): React.CSSProperties =>
  ({ [messageBackgroundProperty]: color }) as React.CSSProperties;
