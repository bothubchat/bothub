// The CSS of TextField first: the search field is a TextField with a class
// of this module. Its module, not the component: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/text-field/styles.module.scss';
import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';
import type { SelectFieldPlacement, SelectFieldSize } from '../types';

export { classes as selectModalClasses };

/** Custom properties of SelectModal parts, set inline. */
export const selectModalProperties = {
  /** `modalWidth`, scaled like the px of the former styled template. */
  width: '--bothub-select-modal-width',
} as const;

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export const getSelectModalClassName = (
  isOpen: boolean,
  disablePortal: boolean | undefined,
  placement: SelectFieldPlacement,
): string =>
  join(
    classes.root,
    disablePortal &&
      (placement === 'bottom-left' || placement === 'bottom-center'
        ? classes['portal-disabled-bottom']
        : classes['portal-disabled-top']),
    !isOpen && classes.closed,
  );

export interface SelectModalPositionWrapperState {
  blur: boolean;
  placement: SelectFieldPlacement;
  width?: string;
  compactWidth?: boolean;
}

export const getSelectModalPositionWrapperClassName = ({
  blur,
  placement,
  width,
  compactWidth,
}: SelectModalPositionWrapperState): string =>
  join(
    classes['position-wrapper'],
    !compactWidth &&
      (width
        ? classes['position-wrapper-custom-width']
        : classes['position-wrapper-full-width']),
    blur && classes['position-wrapper-blur'],
    placement.includes('top')
      ? classes['position-wrapper-top']
      : classes['position-wrapper-bottom'],
  );

/**
 * The inline custom property of `modalWidth`, or undefined: a width the
 * former template interpolated, so its px are scaled like stylis did.
 */
export const getSelectModalWidthStyle = (
  width: string | undefined,
  compactWidth: boolean | undefined,
): React.CSSProperties | undefined =>
  !compactWidth && width
    ? ({
        [selectModalProperties.width]: scaleValue('width', width),
      } as React.CSSProperties)
    : undefined;

const groupsSizeClassNames: Partial<Record<SelectFieldSize, string>> = {
  small: join(classes.groups, classes['groups-small']),
  md: join(classes.groups, classes['groups-md']),
  large: join(classes.groups, classes['groups-large']),
};

export const getSelectModalGroupsClassName = (size: SelectFieldSize): string =>
  groupsSizeClassNames[size] ?? classes.groups;
