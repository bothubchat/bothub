// The CSS of Typography first: the title and the texts of a card are
// Typography elements whose color and margin the module overrides at the
// same specificity. Its module, not the component: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { DescriptionCardVariant, TDescriptionCard } from './types';

export { classes as descriptionCardClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

const variantClasses = classes as Readonly<Record<string, string | undefined>>;

/** The classes of a card. */
export const getDescriptionCardClassName = (
  variant: DescriptionCardVariant,
  type: TDescriptionCard | undefined,
): string =>
  join(
    classes.root,
    variantClasses[variant],
    variant === 'main' && type !== undefined && variantClasses[`main-${type}`],
  );

/** The classes of the border; `glow` follows the pointer. */
export const getDescriptionCardBorderWrapperClassName = (
  variant: DescriptionCardVariant,
  glow = false,
): string =>
  join(
    classes['border-wrapper'],
    variant === 'tertiary' && classes['border-wrapper-tertiary'],
    glow && classes['border-wrapper-glow'],
  );

/** The classes of the box inside the border; `glow` follows the pointer. */
export const getDescriptionCardBackgroundWrapperClassName = (
  glow = false,
): string =>
  join(
    classes['background-wrapper'],
    glow && classes['background-wrapper-glow'],
  );

/** The classes of the content. */
export const getDescriptionCardContentClassName = (
  variant: DescriptionCardVariant,
): string => {
  switch (variant) {
    case 'tertiary':
      return `${classes.content} ${classes['content-tertiary']}`;
    case 'quaternary':
      return `${classes.content} ${classes['content-quaternary']}`;
    default:
      return `${classes.content} ${classes['content-default']}`;
  }
};

/** The classes of the background of a `tertiary` card. */
export const getDescriptionCardBackgroundClassName = (
  variant: DescriptionCardVariant,
): string =>
  variant === 'tertiary'
    ? `${classes.background} ${classes['background-tertiary']}`
    : classes.background;
