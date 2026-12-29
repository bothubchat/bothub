// The CSS of Typography and Skeleton first: the label and the skeleton of a
// checkbox override some of their rules at the same specificity. Their
// modules, not the components: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';

export { classes as checkboxClasses };

/** The custom property of `checkedColor`, set inline on the block. */
export const checkboxCheckedColorProperty = '--bothub-checkbox-checked-color';

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

/** The classes of the label element, as CheckboxStyled rendered them. */
export const getCheckboxClassName = ({
  displayFlex = false,
  disabled = false,
  fullWidth = false,
  rowReverse = false,
  preventScrollOnFocus = false,
}: {
  displayFlex?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  rowReverse?: boolean;
  preventScrollOnFocus?: boolean;
}): string =>
  join(
    classes.root,
    preventScrollOnFocus && classes['prevent-scroll'],
    displayFlex && classes['display-flex'],
    disabled && classes.disabled,
    fullWidth && classes['full-width'],
    rowReverse && classes['row-reverse'],
  );

/** The classes of the input, as CheckboxInput rendered them. */
export const getCheckboxInputClassName = (
  preventScrollOnFocus = false,
): string =>
  join(classes.input, preventScrollOnFocus && classes['input-prevent-scroll']);

/** The inline style of the block: only a `checkedColor` sets one. */
export const getCheckboxBlockStyle = (
  checkedColor: string | undefined,
): React.CSSProperties | undefined =>
  checkedColor
    ? ({ [checkboxCheckedColorProperty]: checkedColor } as React.CSSProperties)
    : undefined;

const skeletonSizeClassNames = classes as Readonly<
  Record<string, string | undefined>
>;

/**
 * The skeleton of a checkbox of `size`: the class of a common size, else
 * the size for Skeleton, scaled like BothubStyleSheetManager scaled the px
 * interpolated into CheckboxBlockSkeleton.
 */
export const getCheckboxSkeletonProps = (
  size: number,
): { className: string; width?: string; height?: string } => {
  const sizeClassName = skeletonSizeClassNames[`skeleton-size-${size}`];
  if (sizeClassName) {
    return { className: join(classes.skeleton, sizeClassName) };
  }

  return {
    className: classes.skeleton,
    width: scaleValue('width', `${size}px`),
    height: scaleValue('height', `${size}px`),
  };
};
