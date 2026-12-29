import classes from './styles.module.scss';
import type { ButtonCorner, ButtonSize, ButtonVariant } from './types';

export { classes as buttonClasses };

/** Custom properties a button sets inline for its `color` and `iconFill`. */
export const buttonProperties = {
  color: '--bothub-button-color',
  iconFill: '--bothub-button-icon-fill',
} as const;

export interface ButtonClassNameOptions {
  variant: ButtonVariant;
  size: ButtonSize;
  corner: ButtonCorner;
  /** The only child is an icon. */
  icon: boolean;
  fullWidth: boolean;
  skeleton: boolean;
  disabled: boolean;
  disableHoverColor: boolean;
  /** `color` is set (inline, as `buttonProperties.color`). */
  colored: boolean;
  /**
   * The `iconFill` of an icon `text` button with hover colors, set inline as
   * `buttonProperties.iconFill`.
   */
  iconFill: boolean;
  /** The theme is in the light mode. */
  light: boolean;
}

interface VariantClasses {
  base: string;
  inactive?: string;
  interactive: string;
  /** `color` changes the background: always, or only while inactive. */
  colored: 'always' | 'inactive' | 'never';
  /** `color` changes the :hover and :active backgrounds. */
  coloredInteractive: boolean;
  /** Has a background: sized by `size`, rounded by `corner`. */
  boxed: boolean;
}

const classesByName: Readonly<Record<string, string | undefined>> = classes;

const variantClass = (
  variant: ButtonVariant,
  options: Omit<VariantClasses, 'base' | 'inactive' | 'interactive'>,
): VariantClasses => ({
  base: classes[variant],
  inactive: classesByName[`${variant}-inactive`],
  interactive: classes[`${variant}-interactive`],
  ...options,
});

// Built once: a render only joins the strings it needs.
const variantClasses: Record<ButtonVariant, VariantClasses> = {
  primary: variantClass('primary', {
    colored: 'always',
    coloredInteractive: true,
    boxed: true,
  }),
  'primary-transparent': variantClass('primary-transparent', {
    colored: 'always',
    coloredInteractive: false,
    boxed: true,
  }),
  'primary-outline': variantClass('primary-outline', {
    colored: 'never',
    coloredInteractive: true,
    boxed: true,
  }),
  gradient: variantClass('gradient', {
    colored: 'always',
    coloredInteractive: true,
    boxed: true,
  }),
  secondary: variantClass('secondary', {
    colored: 'always',
    coloredInteractive: true,
    boxed: true,
  }),
  success: variantClass('success', {
    colored: 'inactive',
    coloredInteractive: false,
    boxed: true,
  }),
  text: variantClass('text', {
    colored: 'never',
    coloredInteractive: false,
    boxed: false,
  }),
  help: variantClass('help', {
    colored: 'never',
    coloredInteractive: false,
    boxed: false,
  }),
};

const sizeClasses: Record<ButtonSize, [text: string, icon: string]> = {
  small: [classes.small, classes['small-icon']],
  md: [classes.md, classes['md-icon']],
};

/** The classes of a button element, as ButtonStyled rendered its rules. */
export const getButtonClassName = ({
  variant,
  size,
  corner,
  icon,
  fullWidth,
  skeleton,
  disabled,
  disableHoverColor,
  colored,
  iconFill,
  light,
}: ButtonClassNameOptions): string => {
  const variantClassNames = variantClasses[variant] as
    | VariantClasses
    | undefined;
  const inactive = disabled || skeleton;
  let className: string = classes.root;

  // An unknown variant had no rules of its own in the styled component.
  if (variantClassNames) {
    className += ` ${variantClassNames.base}`;
    if (!inactive) {
      className += ` ${variantClassNames.interactive}`;
    } else if (variantClassNames.inactive) {
      className += ` ${variantClassNames.inactive}`;
    }
    if (
      colored &&
      (variantClassNames.colored === 'always' ||
        (variantClassNames.colored === 'inactive' && inactive))
    ) {
      className += ` ${classes.colored}`;
    }
    if (colored && !inactive && variantClassNames.coloredInteractive) {
      className += ` ${classes['colored-interactive']}`;
    }
    if (variantClassNames.boxed) {
      className += ` ${(sizeClasses[size] ?? sizeClasses.small)[icon ? 1 : 0]}`;
      if (icon && corner === 'rounded') {
        className += ` ${classes.rounded}`;
      }
    } else {
      className += ` ${classes.flat}`;
    }
  }
  if (fullWidth) {
    className += ` ${classes['full-width']}`;
  }
  if (disabled) {
    className += ` ${classes.disabled}`;
  } else if (skeleton) {
    className += ` ${classes.skeleton}`;
  }
  if (variant === 'text' && !disabled && !disableHoverColor) {
    if (icon) {
      className += ` ${classes['text-icon']}`;
      if (iconFill) {
        className += ` ${classes['text-icon-fill']}`;
      }
    } else {
      className += ` ${classes['text-hover']}`;
    }
  }
  if (light && variant === 'primary-outline') {
    className += ` ${classes['outline-light']}`;
  }

  return className;
};

const labelColorClasses: Partial<Record<ButtonVariant, string>> = {
  primary: classes['label-primary'],
  'primary-transparent': classes['label-primary'],
  'primary-outline': classes['label-primary-outline'],
};

/** The classes of ButtonText, the label of a string child. */
export const getButtonTextClassName = (
  variant: ButtonVariant,
  size: ButtonSize,
  disabled: boolean,
): string => {
  let className = classes.label;
  if (size === 'md') {
    className += ` ${classes['label-md']}`;
  }
  if (disabled) {
    className += ` ${classes['label-disabled']}`;
  } else {
    const colorClass = labelColorClasses[variant];
    if (colorClass) {
      className += ` ${colorClass}`;
    }
  }

  return className;
};
