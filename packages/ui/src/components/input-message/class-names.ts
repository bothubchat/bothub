// The CSS of Typography and Button first: the warnings, the texts of the
// edited message and some of the buttons are those components with a class
// of this module, which overrides their color, padding and transform at the
// same specificity. Their modules, not the components: a bundler keeps a
// bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import classes from './styles.module.scss';

export { classes as inputMessageClasses };

export interface InputMessageState {
  /** The textarea has the focus. */
  active: boolean;
  disabled: boolean;
  /** Nothing to type into: `textAreaDisabled` or a voice is recorded. */
  readOnly: boolean;
  dragActive: boolean;
}

/** The classes of the field, as InputMessageStyled rendered them. */
export const getInputMessageClassName = ({
  active,
  disabled,
  readOnly,
  dragActive,
}: InputMessageState): string => {
  let className: string = classes.root;
  // `disabled` wins over the other states.
  if (disabled) {
    className += ` ${classes.disabled}`;
  } else {
    className += ` ${classes.interactive}`;
    if (active) {
      className += ` ${classes.active}`;
    }
    if (readOnly) {
      className += ` ${classes['read-only']}`;
    }
  }
  if (dragActive) {
    className += ` ${classes['drag-active']}`;
  }

  return className;
};

// The rest are fixed sets, built once.

const disabledTextAreaClassName = `${classes['text-area']} ${classes['text-area-disabled']}`;

export const getInputMessageTextAreaClassName = (disabled: boolean): string =>
  disabled ? disabledTextAreaClassName : classes['text-area'];

const uploadButtonClassName = `${classes['round-button']} ${classes['upload-button']}`;
const disabledUploadButtonClassName = `${uploadButtonClassName} ${classes['upload-button-disabled']}`;

export const getInputMessageUploadButtonClassName = (
  disabled: boolean,
): string => (disabled ? disabledUploadButtonClassName : uploadButtonClassName);

const voiceButtonClassName = `${classes['round-button']} ${classes['voice-button']}`;
const recordingVoiceButtonClassName = `${voiceButtonClassName} ${classes['voice-button-recording']}`;

export const getInputMessageVoiceButtonClassName = (
  recording: boolean,
): string => (recording ? recordingVoiceButtonClassName : voiceButtonClassName);

/** Send, and stop in its place. */
export const inputMessageSendButtonClassName = `${classes['round-button']} ${classes['send-button']}`;

export const inputMessageVoiceFilesClassName = `${classes.files} ${classes['voice-files']}`;

export const inputMessageEditFilesClassName = `${classes['edit-text']} ${classes['edit-files']}`;
