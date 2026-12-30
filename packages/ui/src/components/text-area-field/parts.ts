import { part } from '@/ui/utils/part';
import {
  getTextAreaFieldBlockClassName,
  textAreaFieldClasses,
} from './class-names';

export interface TextAreaFieldBlockProps {
  $focus: boolean;
  $error: boolean;
  $disabled: boolean;
  $skeleton: boolean;
  $glow?: boolean;
}

/**
 * The block around the textarea, for `renderTextAreaBlock` of
 * TextAreaField.
 */
export const TextAreaFieldBlock = part('div')<TextAreaFieldBlockProps>(
  ({ $focus, $error, $disabled, $skeleton, $glow }) => ({
    className: getTextAreaFieldBlockClassName({
      focus: $focus,
      error: $error,
      disabled: $disabled,
      skeleton: $skeleton,
      glow: $glow,
    }),
  }),
);

/** The textarea, for `renderTextAreaBlock` of TextAreaField. */
export const TextAreaFieldTextArea = part('textarea')({
  className: textAreaFieldClasses.textarea,
});
