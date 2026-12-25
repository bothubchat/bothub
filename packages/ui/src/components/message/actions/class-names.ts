// The CSS of Typography first: the text of a menu item overrides its font at
// the same specificity. Its module, not the component: a bundler keeps a
// bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import { messageClasses } from '../class-names';
import type { MessageVariant } from '../types';
import classes from './styles.module.scss';

export { classes as messageActionsClasses };

const userRowClassName = `${classes.root} ${classes.user} ${messageClasses.reveal}`;
const assistantRowClassName = `${classes.root} ${classes.assistant}`;

/** The classes of the row of actions: under a bubble it shows on hover. */
export const getMessageActionsClassName = (variant: MessageVariant): string =>
  variant === 'user' ? userRowClassName : assistantRowClassName;

const belowClassName = `${classes.modal} ${classes['modal-below']}`;
const aboveClassName = `${classes.modal} ${classes['modal-above']}`;

/**
 * The classes of the menu. It opens from its button: to the right under an
 * answer, to the left under a bubble; `invertedX` swaps them, `invertedY`
 * opens it over the row.
 */
export const getMessageActionsModalClassName = (
  variant: MessageVariant,
  invertedX: boolean,
  invertedY: boolean,
): string => {
  const toRight = variant === 'assistant' ? !invertedX : invertedX;

  return `${invertedY ? aboveClassName : belowClassName} ${
    toRight ? classes['modal-right'] : classes['modal-left']
  }`;
};

const activeOptionClassName = `${classes.option} ${classes['option-active']}`;

export const getMessageActionsOptionClassName = (
  active: boolean | undefined,
): string => (active ? activeOptionClassName : classes.option);

const buttonClassName = `${classes.button} ${classes['button-regular']}`;
const activeButtonClassName = `${buttonClassName} ${classes['button-active']}`;
const compactButtonClassName = `${classes.button} ${classes['button-compact']}`;
const activeCompactButtonClassName = `${compactButtonClassName} ${classes['button-active']}`;

export const getMessageActionsButtonClassName = (
  active: boolean | undefined,
  compact: boolean | undefined,
): string => {
  if (compact) {
    return active ? activeCompactButtonClassName : compactButtonClassName;
  }

  return active ? activeButtonClassName : buttonClassName;
};
