// The CSS of Typography and Button first: the duration, the text and the
// play button of a voice message are those components with a class of this
// module, which overrides some of their rules at the same specificity (the
// color of Typography, the cursor of Button). Their modules, not the
// components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import type React from 'react';
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import type { MessageColor } from '../types';
import classes from './styles.module.scss';

export { classes as voiceClasses };

/** Custom properties of the player, set inline. */
export const voiceProperties = {
  /** The `color` of a message that isn't a named one: its selected text. */
  color: '--bothub-message-voice-color',
} as const;

// The classes of each part, as the styled parts rendered them.

const loadingMainClassName = `${classes.main} ${classes['main-loading']}`;

export const getVoiceMainClassName = (loading: boolean): string =>
  loading ? loadingMainClassName : classes.main;

const durationClassNames = {
  input: `${classes.duration} ${classes['duration-input']}`,
  message: `${classes.duration} ${classes['duration-message']}`,
};

export const getVoiceDurationClassName = (
  variant: 'input' | 'message',
): string =>
  variant === 'input' ? durationClassNames.input : durationClassNames.message;

const textClassNames = {
  default: `${classes.text} ${classes['text-default']}`,
  green: `${classes.text} ${classes['text-green']}`,
  purple: `${classes.text} ${classes['text-purple']}`,
  custom: `${classes.text} ${classes['text-custom']}`,
};

/** The props of the text of a message of `color`. */
export const getVoiceTextProps = (
  color: MessageColor,
): { className: string; style?: React.CSSProperties } => {
  switch (color) {
    case 'default':
    case 'green':
    case 'purple':
      return { className: textClassNames[color as 'default'] };
    default:
      return {
        className: textClassNames.custom,
        style: { [voiceProperties.color]: color } as React.CSSProperties,
      };
  }
};
