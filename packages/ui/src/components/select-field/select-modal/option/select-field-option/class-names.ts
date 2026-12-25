// The CSS of Typography first: the texts of an option are Typography
// elements with a class of this module, which overrides their color and
// font weight at the same specificity. Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import type React from 'react';
import classes from './styles.module.scss';
import type { SelectFieldSize } from '../../../types';
import type { TypographyVariant } from '@/ui/components/typography';

export { classes as selectFieldOptionClasses };

/** Custom properties of an option, set inline. */
export const selectFieldOptionProperties = {
  /** `selectedColor` of a selected option. */
  selectedColor: '--bothub-select-field-option-selected-color',
  /** The color swatch of an option with a `color`. */
  color: '--bothub-select-field-option-color',
} as const;

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

export interface SelectFieldOptionState {
  selected: boolean;
  disabled: boolean;
  size: SelectFieldSize;
  selectedColor?: string;
  backgroundHoverColor?: 'gradient' | 'primary';
}

const sizeClassNames: Partial<Record<SelectFieldSize, string>> = {
  small: classes.small,
  md: classes.md,
  large: classes.large,
};

const getStateClassName = ({
  selected,
  disabled,
  selectedColor,
  backgroundHoverColor,
}: SelectFieldOptionState): string => {
  if (disabled) {
    return classes.disabled;
  }
  switch (backgroundHoverColor) {
    case 'gradient':
      return classes.gradient;
    case 'primary':
      return classes.primary;
    default:
      if (!selected) {
        return classes.selectable;
      }
      return selectedColor
        ? join(classes.selected, classes['selected-custom'])
        : classes.selected;
  }
};

/** The classes of an option, as SelectFieldOptionStyled rendered them. */
export const getSelectFieldOptionClassName = (
  state: SelectFieldOptionState,
): string =>
  join(classes.root, sizeClassNames[state.size], getStateClassName(state));

/** The inline style of an option: `selectedColor` while it applies. */
export const getSelectFieldOptionStyle = ({
  selected,
  disabled,
  selectedColor,
  backgroundHoverColor,
}: SelectFieldOptionState): React.CSSProperties | undefined =>
  selected &&
  selectedColor &&
  !disabled &&
  backgroundHoverColor !== 'gradient' &&
  backgroundHoverColor !== 'primary'
    ? ({
        [selectFieldOptionProperties.selectedColor]: selectedColor,
      } as React.CSSProperties)
    : undefined;

const textVariants: Partial<Record<SelectFieldSize, TypographyVariant>> = {
  small: 'input-sm',
  md: 'button-sm',
};

/** The Typography variant of an option text by the size. */
export const getSelectFieldOptionTextVariant = (
  size: SelectFieldSize,
): TypographyVariant => textVariants[size] ?? 'body-m-semibold';

export const getSelectFieldOptionTextClassName = (
  selected: boolean,
  bold?: boolean,
): string =>
  join(
    classes.text,
    selected && classes['text-selected'],
    bold && classes['text-bold'],
  );

export const getSelectFieldColorOptionTextClassName = (
  selected: boolean,
): string =>
  selected
    ? join(classes['color-text'], classes['color-text-selected'])
    : classes['color-text'];
