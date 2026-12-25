// The CSS of Typography and Skeleton first: the texts and the skeleton of
// the player are those components with a class of this module, which
// overrides some of their rules at the same specificity (the color and the
// alignment of Typography). Their modules, not the components: a bundler
// keeps a bare import only of a file with side effects, and the package
// marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import classes from './styles.module.scss';

export { classes as videoClasses };

const join = (...classNames: (string | false)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export const getVideoClassName = (
  isFullScreen: boolean,
  hideCursor: boolean,
): string =>
  join(
    classes.root,
    hideCursor && classes['cursor-hidden'],
    isFullScreen && classes['full-screen'],
  );

/** On touch the shade is also under the shown controls. */
export const getVideoShadeClassName = (
  isEnded: boolean,
  areControlsVisible: boolean,
): string =>
  join(
    classes.shade,
    isEnded && classes['shade-ended'],
    areControlsVisible && classes['shade-controls'],
  );

export const getVideoControlsClassName = (
  isVisible: boolean,
  isFullScreen: boolean,
): string =>
  join(
    classes.controls,
    isVisible && classes['controls-visible'],
    isFullScreen && classes['controls-full-screen'],
  );

const centerVisibleClassName = join(classes.center, classes['center-visible']);

export const getVideoCenterClassName = (isVisible: boolean): string =>
  isVisible ? centerVisibleClassName : classes.center;

const miniProgressVisibleClassName = join(
  classes['mini-progress'],
  classes['mini-progress-visible'],
);

export const getVideoMiniProgressClassName = (isVisible: boolean): string =>
  isVisible ? miniProgressVisibleClassName : classes['mini-progress'];

/** A button of the player that touch devices don't have. */
export const videoDesktopButtonClassName = join(
  classes.button,
  classes['button-desktop'],
);

export const videoSpeedButtonClassName = join(
  classes.button,
  classes['speed-button'],
);

export const videoCenterPlayClassName = join(
  classes.button,
  classes['center-play'],
);
