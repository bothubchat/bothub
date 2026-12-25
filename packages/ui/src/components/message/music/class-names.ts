// The CSS of Typography, Button and Skeleton first: the title, the time, the
// play button and the skeleton of the player are those components with a
// class of this module, which overrides some of their rules at the same
// specificity (the color and line height of Typography, the radius and
// transition of Button, the size of Skeleton). Their modules, not the
// components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import type { MessageVariant } from '../types';
import classes from './styles.module.scss';

export { classes as musicClasses };

// The classes of each part, as the styled parts rendered them.

const rootClassNames = {
  withCover: `${classes.root} ${classes['with-cover']}`,
  withoutCover: `${classes.root} ${classes['without-cover']}`,
};

export const getMusicClassName = (hasCover: boolean): string =>
  hasCover ? rootClassNames.withCover : rootClassNames.withoutCover;

const skeletonClassNames = {
  withCover: `${classes.skeleton} ${classes['skeleton-with-cover']}`,
  withoutCover: `${classes.skeleton} ${classes['skeleton-without-cover']}`,
};

export const getMusicSkeletonClassName = (hasCover: boolean): string =>
  hasCover ? skeletonClassNames.withCover : skeletonClassNames.withoutCover;

const createTextClassNames = (variant: 'user' | 'assistant') => ({
  title: `${classes.title} ${classes[`text-${variant}`]}`,
  time: `${classes.time} ${classes[`text-${variant}`]}`,
});

const textClassNames = {
  assistant: createTextClassNames('assistant'),
  user: createTextClassNames('user'),
};

/** The classes of the title and the time in a message of `variant`. */
export const getMusicTextClassNames = (
  variant: MessageVariant,
): { title: string; time: string } =>
  variant === 'assistant' ? textClassNames.assistant : textClassNames.user;

const disabledSliderClassName = `${classes.slider} ${classes['slider-disabled']}`;

export const getMusicSliderClassName = (disabled: boolean): string =>
  disabled ? disabledSliderClassName : classes.slider;
