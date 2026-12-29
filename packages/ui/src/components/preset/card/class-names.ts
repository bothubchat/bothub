// The CSS of Typography, Skeleton and Badge first: the description goes on a
// Typography element, the skeleton line on a Skeleton, the category on a
// Badge, and they override some of their rules at the same specificity.
// Their modules, not the components: a bundler keeps a bare import only of a
// file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/badge/styles.module.scss';
import type React from 'react';
import classes from './styles.module.scss';

export { classes as presetCardClasses };

/** The custom property a line sets inline for `color`. */
export const presetCardColorProperty = '--bothub-preset-card-color';

/** The classes of the card, as PresetCardStyled rendered it. */
export const getPresetCardClassName = (
  skeleton: boolean,
  loading: boolean,
): string =>
  [
    classes.root,
    (skeleton || loading) && classes.progress,
    !skeleton && classes.interactive,
  ]
    .filter(Boolean)
    .join(' ');

/** The classes of the line, as PresetCardLine rendered it. */
export const getPresetCardLineClassName = (skeleton: boolean): string =>
  skeleton ? `${classes.line} ${classes['line-skeleton']}` : classes.line;

/** The inline style of a line with a `color`. */
export const getPresetCardLineStyle = (
  color: string | undefined,
): React.CSSProperties | undefined =>
  color === undefined
    ? undefined
    : ({ [presetCardColorProperty]: color } as React.CSSProperties);

/** The classes of the description, as PresetCardDescription rendered it. */
export const getPresetCardDescriptionClassName = (skeleton: boolean): string =>
  skeleton
    ? `${classes.description} ${classes['description-skeleton']}`
    : classes.description;
